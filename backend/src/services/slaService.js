const dayjs = require('dayjs');
const env = require('../config/env');
const masterRepository = require('../repositories/masterRepository');
const ticketRepository = require('../repositories/ticketRepository');
const employeeRepository = require('../repositories/employeeRepository');
const notificationService = require('./notificationService');
const auditService = require('./auditService');

function calculateDueDates(priority, baseDate = new Date()) {
  return {
    responseDue: dayjs(baseDate).add(priority.ResponseSLAHours, 'hour').toDate(),
    resolutionDue: dayjs(baseDate).add(priority.ResolutionSLAHours, 'hour').toDate()
  };
}

async function canReopen(ticket) {
  const days = Number(await masterRepository.configValue('REOPEN_ALLOWED_DAYS', env.sla.reopenAllowedDays));
  const anchor = ticket.ClosedDate || ticket.ResolvedDate;
  return anchor && dayjs().diff(dayjs(anchor), 'day', true) <= days;
}

async function processSlaWarningsAndBreaches() {
  const warningMinutes = Number(await masterRepository.configValue('SLA_WARNING_MINUTES', env.sla.warningMinutes));
  const tickets = await ticketRepository.slaCandidates(warningMinutes);
  for (const ticket of tickets) {
    const overdue = dayjs(ticket.ResolutionDue).isBefore(dayjs());
    if (overdue) {
      await ticketRepository.markSlaBreached(ticket.TicketID);
      
      let escUser = null;
      let escUser2 = null;
      try {
        const { query } = require('../config/db');
        const mappingRows = await query(`
          SELECT EscalationRoleID, EscalationEmployeeID, EscalationRoleID2, EscalationEmployeeID2 
          FROM WorkflowAssignment 
          WHERE CategoryID = :categoryId AND SubCategoryID = :subCategoryId
        `, {
          categoryId: ticket.CategoryID,
          subCategoryId: ticket.SubCategoryID
        });
        const mapping = mappingRows[0];
        if (mapping) {
          // Level 1 Resolution
          if (mapping.EscalationEmployeeID) {
            escUser = await employeeRepository.findById(mapping.EscalationEmployeeID);
          }
          if (!escUser && mapping.EscalationRoleID) {
            const escUsers = await employeeRepository.list({ roleId: mapping.EscalationRoleID, isActive: true });
            escUser = escUsers.rows?.[0] || null;
          }

          // Level 2 Resolution
          if (mapping.EscalationEmployeeID2) {
            escUser2 = await employeeRepository.findById(mapping.EscalationEmployeeID2);
          }
          if (!escUser2 && mapping.EscalationRoleID2) {
            const escUsers2 = await employeeRepository.list({ roleId: mapping.EscalationRoleID2, isActive: true });
            escUser2 = escUsers2.rows?.[0] || null;
          }
        }
      } catch (err) {
        console.error('Failed to resolve escalation targets:', err);
      }

      if (escUser) {
        await ticketRepository.addEscalation({
          ticketId: ticket.TicketID,
          level: 1,
          escalatedTo: escUser.EmployeeID,
          reason: 'Resolution SLA breached (Level 1)'
        });
        
        let hrIds = [];
        try {
          const { query } = require('../config/db');
          const hrRows = await query('SELECT EmployeeID FROM Employees WHERE RoleID IN (2, 3, 5) AND IsActive = TRUE');
          hrIds = hrRows.map(r => r.EmployeeID);
        } catch (err) {
          console.error('Failed to load HR team for escalation:', err);
        }

        const notifyTargets = new Set();
        notifyTargets.add(ticket.EmployeeID);
        for (const hrId of hrIds) {
          notifyTargets.add(hrId);
        }
        if (ticket.AssignedTo) notifyTargets.add(ticket.AssignedTo);
        notifyTargets.add(escUser.EmployeeID);

        const notifications = Array.from(notifyTargets).map(targetId => ({
          ticketId: ticket.TicketID,
          employeeId: targetId,
          type: 'SLA_BREACH',
          text: targetId === ticket.EmployeeID
            ? `Ticket ${ticket.TicketNumber} has breached resolution SLA. It has been escalated (Level 1) to ${escUser.EmployeeName}.`
            : targetId === escUser.EmployeeID
              ? `Ticket ${ticket.TicketNumber} has breached resolution SLA. It is now escalated (Level 1) to you.`
              : `Ticket ${ticket.TicketNumber} has breached resolution SLA. It has been escalated (Level 1) to ${escUser.EmployeeName}.`
        }));
        await notificationService.notifyMany(notifications);
      }

      if (escUser2) {
        await ticketRepository.addEscalation({
          ticketId: ticket.TicketID,
          level: 2,
          escalatedTo: escUser2.EmployeeID,
          reason: 'Resolution SLA breached (Level 2)'
        });

        let hrIds = [];
        try {
          const { query } = require('../config/db');
          const hrRows = await query('SELECT EmployeeID FROM Employees WHERE RoleID IN (2, 3, 5) AND IsActive = TRUE');
          hrIds = hrRows.map(r => r.EmployeeID);
        } catch (err) {
          console.error('Failed to load HR team for escalation:', err);
        }

        const notifyTargets = new Set();
        notifyTargets.add(ticket.EmployeeID);
        for (const hrId of hrIds) {
          notifyTargets.add(hrId);
        }
        if (ticket.AssignedTo) notifyTargets.add(ticket.AssignedTo);
        notifyTargets.add(escUser2.EmployeeID);

        const notifications = Array.from(notifyTargets).map(targetId => ({
          ticketId: ticket.TicketID,
          employeeId: targetId,
          type: 'SLA_BREACH',
          text: targetId === ticket.EmployeeID
            ? `Ticket ${ticket.TicketNumber} has breached resolution SLA. It has been escalated (Level 2) to ${escUser2.EmployeeName}.`
            : targetId === escUser2.EmployeeID
              ? `Ticket ${ticket.TicketNumber} has breached resolution SLA. It is now escalated (Level 2) to you.`
              : `Ticket ${ticket.TicketNumber} has breached resolution SLA. It has been escalated (Level 2) to ${escUser2.EmployeeName}.`
        }));
        await notificationService.notifyMany(notifications);
      }
      await auditService.record('SYSTEM', 'SLA breached', 'Tickets', ticket.TicketID, { ticketNumber: ticket.TicketNumber });
    } else {
      await ticketRepository.markSlaWarningSent(ticket.TicketID);
      await notificationService.notifyMany([
        {
          ticketId: ticket.TicketID,
          employeeId: ticket.EmployeeID,
          type: 'SLA_WARNING',
          text: `Ticket ${ticket.TicketNumber} is approaching resolution SLA.`
        },
        ticket.AssignedTo && {
          ticketId: ticket.TicketID,
          employeeId: ticket.AssignedTo,
          type: 'SLA_WARNING',
          text: `Ticket ${ticket.TicketNumber} is approaching resolution SLA. Please take immediate action.`
        }
      ]);
    }
  }
  return tickets.length;
}

async function autoCloseResolvedTickets() {
  const days = Number(await masterRepository.configValue('AUTO_CLOSE_DAYS', env.sla.autoCloseDays));
  const closeStatusId = await masterRepository.statusId('Closed');
  const tickets = await ticketRepository.resolvedForAutoClose(days);
  for (const ticket of tickets) {
    await ticketRepository.updateStatus({
      ticketId: ticket.TicketID,
      newStatusId: closeStatusId,
      changedBy: 'SYSTEM',
      remarks: `Auto-closed after ${days} days in Resolved status`
    });
    await notificationService.notify({
      ticketId: ticket.TicketID,
      employeeId: ticket.EmployeeID,
      type: 'AUTO_CLOSED',
      text: `Ticket ${ticket.TicketNumber} has been auto-closed.`
    });
    try {
      await notificationService.sendCsatRatingMail(ticket.TicketID);
    } catch (err) {
      console.error('Failed to send CSAT email:', err);
    }
  }
  return tickets.length;
}

module.exports = { calculateDueDates, canReopen, processSlaWarningsAndBreaches, autoCloseResolvedTickets };
