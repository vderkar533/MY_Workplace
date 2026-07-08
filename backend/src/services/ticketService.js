const dayjs = require('dayjs');
const masterRepository = require('../repositories/masterRepository');
const ticketRepository = require('../repositories/ticketRepository');
const employeeRepository = require('../repositories/employeeRepository');
const { AppError } = require('../utils/errors');
const slaService = require('./slaService');
const workflowService = require('./workflowService');
const notificationService = require('./notificationService');
const auditService = require('./auditService');

async function createTicket(input, user) {
  const sub = await masterRepository.getSubCategoryWithPriority(input.subCategoryId);
  if (!sub || Number(sub.CategoryID) !== Number(input.categoryId)) throw new AppError('Invalid category/subcategory combination', 400);
  const openId = await masterRepository.statusId('Open');
  const assignedId = await masterRepository.statusId('Assigned');
  const assignee = await workflowService.resolveAssignee(input.categoryId, input.subCategoryId);
  const statusId = assignee ? assignedId : openId;
  const { responseDue, resolutionDue } = slaService.calculateDueDates(sub);
  const { ticketId, ticketNumber } = await ticketRepository.createTicket({
    employeeId: user.employeeId,
    categoryId: input.categoryId,
    subCategoryId: input.subCategoryId,
    priorityId: sub.PriorityID,
    subject: input.subject,
    description: input.description || null,
    assignedTo: assignee,
    statusId,
    responseDue,
    resolutionDue
  }, { changedBy: user.employeeId, remarks: 'Ticket created' });
  const ticket = await ticketRepository.findById(ticketId);
  await auditService.record(user.employeeId, 'Ticket Created', 'Tickets', ticketId, { ticketNumber });
  
  const notifyTargetIds = [];
  if (assignee) {
    notifyTargetIds.push(assignee);
    
    // Rule 4: If assignee has role HR Head (RoleID = 5), notify his team (HR Managers = 3, HR Executives = 2)
    try {
      const assigneeUser = await employeeRepository.findById(assignee);
      if (assigneeUser && Number(assigneeUser.RoleID) === 5) {
        const { query } = require('../config/db');
        const teamRows = await query('SELECT EmployeeID FROM Employees WHERE RoleID IN (2, 3) AND IsActive = TRUE');
        for (const member of teamRows) {
          if (member.EmployeeID !== assignee) {
            notifyTargetIds.push(member.EmployeeID);
          }
        }
      }
    } catch (err) {
      console.error('Failed to resolve Head team:', err);
    }
  } else {
    try {
      const { query } = require('../config/db');
      const mappingRows = await query('SELECT AssignedRoleID FROM WorkflowAssignment WHERE CategoryID = :categoryId AND SubCategoryID = :subCategoryId', {
        categoryId: input.categoryId,
        subCategoryId: input.subCategoryId
      });
      const assignedRoleId = mappingRows[0]?.AssignedRoleID || 2;
      
      // Rule 4: If assigned role is HR Head (5), notify active Heads + his team (HR Managers = 3, HR Executives = 2)
      let targetRoleIds = [assignedRoleId];
      if (Number(assignedRoleId) === 5) {
        targetRoleIds = [2, 3, 5];
      }
      
      const hrUsers = await employeeRepository.list({ limit: 100 });
      for (const hrUser of hrUsers.rows) {
        if (targetRoleIds.includes(Number(hrUser.RoleID)) && hrUser.IsActive) {
          notifyTargetIds.push(hrUser.EmployeeID);
        }
      }
    } catch (err) {
      console.error('Failed to resolve unassigned HR targets:', err);
    }
  }

  const notifications = [
    { ticketId, employeeId: user.employeeId, type: 'TICKET_CREATED', text: `Ticket ${ticketNumber} has been created.` }
  ];
  for (const targetId of notifyTargetIds) {
    notifications.push({
      ticketId,
      employeeId: targetId,
      type: assignee ? 'TICKET_ASSIGNED' : 'NEW_TICKET_ALERT',
      text: assignee ? `Ticket ${ticketNumber} has been assigned to you.` : `A new ticket ${ticketNumber} has been logged in your category and requires attention.`
    });
  }
  await notificationService.notifyMany(notifications);
  
  return ticket;
}

async function listTickets(filters, user) {
  if (user.roleName === 'Employee') filters.employeeId = user.employeeId;
  if (user.roleName === 'HR Executive') filters.assignedTo = user.employeeId;
  return ticketRepository.list(filters);
}

async function getTicket(ticketId, user) {
  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) throw new AppError('Ticket not found', 404);
  if (user.roleName === 'Employee' && ticket.EmployeeID !== user.employeeId) throw new AppError('Forbidden', 403);
  if (user.roleName === 'HR Executive' && ticket.AssignedTo !== user.employeeId) throw new AppError('Forbidden', 403);
  
  const attachments = await ticketRepository.attachments(ticketId);
  ticket.attachments = attachments || [];
  return ticket;
}

async function changeStatus(ticketId, { statusId, remarks }, user) {
  const ticket = await getTicket(ticketId, user);
  if (Number(statusId) === 6) { // Closed
    if (ticket.StatusName !== 'Resolved' && !ticket.CloseApproved) {
      throw new AppError('Ticket must be resolved first before it can be closed. If you require direct closure, you must request approval first.', 400);
    }
  }
  await ticketRepository.updateStatus({ ticketId, newStatusId: statusId, changedBy: user.employeeId, remarks });
  const updated = await ticketRepository.findById(ticketId);
  
  if (Number(statusId) === 6) { // Closed
    try {
      await notificationService.sendCsatRatingMail(ticketId);
    } catch (err) {
      console.error('Failed to send CSAT email:', err);
    }
  }
  await auditService.record(user.employeeId, 'Ticket Status Updated', 'Tickets', ticketId, { from: ticket.StatusName, to: updated.StatusName });
  
  const isHrAction = user.roleName !== 'Employee';
  const isHeadAction = user.roleName === 'HR Head';
  const isTicketNew = ['Open', 'Assigned'].includes(ticket.StatusName);
  
  if (isHeadAction && isTicketNew) {
    // Rule 4: when head takes any action notify to his team as well as user in case of ticket created only.
    try {
      const { query } = require('../config/db');
      const teamRows = await query('SELECT EmployeeID FROM Employees WHERE RoleID IN (2, 3) AND IsActive = TRUE');
      const teamIds = teamRows.map(r => r.EmployeeID);
      
      const notifications = [
        {
          ticketId,
          employeeId: ticket.EmployeeID,
          type: 'STATUS_CHANGED',
          text: `Ticket ${ticket.TicketNumber} status changed to ${updated.StatusName}.`
        }
      ];
      for (const teamId of teamIds) {
        notifications.push({
          ticketId,
          employeeId: teamId,
          type: 'STATUS_CHANGED',
          text: `HR Head has updated Ticket ${ticket.TicketNumber} status to ${updated.StatusName}.`
        });
      }
      await notificationService.notifyMany(notifications);
    } catch (err) {
      console.error('Failed to notify Head team on status update:', err);
    }
  } else if (isHrAction) {
    // Rule 2: when any action taken against any ticket by hr team should be notified to user only not the team
    await notificationService.notifyMany([
      {
        ticketId,
        employeeId: ticket.EmployeeID,
        type: 'STATUS_CHANGED',
        text: `Ticket ${ticket.TicketNumber} status changed to ${updated.StatusName}.`
      }
    ]);
  } else {
    // Employee action
    await notificationService.notifyMany([
      {
        ticketId,
        employeeId: ticket.EmployeeID,
        type: 'STATUS_CHANGED',
        text: `Ticket ${ticket.TicketNumber} status changed to ${updated.StatusName}.`
      },
      ticket.AssignedTo && {
        ticketId,
        employeeId: ticket.AssignedTo,
        type: 'STATUS_CHANGED',
        text: `Ticket ${ticket.TicketNumber} status changed to ${updated.StatusName}.`
      }
    ].filter(Boolean));
  }
  return updated;
}

async function reassign(ticketId, { assignedTo, remarks }, user) {
  const ticket = await getTicket(ticketId, user);
  const assigned = await employeeRepository.findById(assignedTo);
  if (!assigned) throw new AppError('Assignee not found', 404);
  const assignedStatus = await masterRepository.statusId('Assigned');
  await ticketRepository.updateStatus({ ticketId, newStatusId: assignedStatus, changedBy: user.employeeId, remarks, assignedTo });
  await auditService.record(user.employeeId, 'Ticket Reassigned', 'Tickets', ticketId, { assignedTo });
  
  const isHrAction = user.roleName !== 'Employee';
  const isHeadAction = user.roleName === 'HR Head';
  const isTicketNew = ['Open', 'Assigned'].includes(ticket.StatusName);
  
  if (isHeadAction && isTicketNew) {
    // Rule 4: when head takes any action notify to his team as well as user in case of ticket created only.
    try {
      const { query } = require('../config/db');
      const teamRows = await query('SELECT EmployeeID FROM Employees WHERE RoleID IN (2, 3) AND IsActive = TRUE');
      const teamIds = teamRows.map(r => r.EmployeeID);
      
      const notifications = [
        { ticketId, employeeId: ticket.EmployeeID, type: 'TICKET_REASSIGNED', text: `Ticket ${ticket.TicketNumber} has been reassigned to ${assigned.EmployeeName}. Remarks: ${remarks || ''}` },
        { ticketId, employeeId: assignedTo, type: 'TICKET_ASSIGNED', text: `Ticket ${ticket.TicketNumber} has been assigned to you.` }
      ];
      for (const teamId of teamIds) {
        if (teamId !== assignedTo) {
          notifications.push({
            ticketId,
            employeeId: teamId,
            type: 'TICKET_REASSIGNED',
            text: `HR Head reassigned Ticket ${ticket.TicketNumber} to ${assigned.EmployeeName}.`
          });
        }
      }
      await notificationService.notifyMany(notifications);
    } catch (err) {
      console.error('Failed to notify Head team on reassign:', err);
    }
  } else if (isHrAction) {
    // Rule 2: when any action taken against any ticket by hr team should be notified to user only not the team
    // Note: the new assignee is notified as they are the direct target of reassignment.
    await notificationService.notifyMany([
      { ticketId, employeeId: ticket.EmployeeID, type: 'TICKET_REASSIGNED', text: `Ticket ${ticket.TicketNumber} has been reassigned to ${assigned.EmployeeName}. Remarks: ${remarks || ''}` },
      { ticketId, employeeId: assignedTo, type: 'TICKET_ASSIGNED', text: `Ticket ${ticket.TicketNumber} has been assigned to you.` }
    ]);
  } else {
    await notificationService.notifyMany([
      { ticketId, employeeId: assignedTo, type: 'TICKET_ASSIGNED', text: `Ticket ${ticket.TicketNumber} has been assigned to you.` },
      { ticketId, employeeId: ticket.EmployeeID, type: 'TICKET_REASSIGNED', text: `Ticket ${ticket.TicketNumber} has been reassigned to ${assigned.EmployeeName}. Remarks: ${remarks || ''}` }
    ]);
  }
  return ticketRepository.findById(ticketId);
}

async function reopen(ticketId, remarks, user) {
  const ticket = await getTicket(ticketId, user);
  if (!(await slaService.canReopen(ticket))) throw new AppError('Ticket cannot be reopened after configured reopen period', 400);
  const reopenedId = await masterRepository.statusId('Reopened');
  await ticketRepository.updateStatus({ ticketId, newStatusId: reopenedId, changedBy: user.employeeId, remarks });
  await auditService.record(user.employeeId, 'Ticket Reopened', 'Tickets', ticketId, {});
  
  const isHrAction = user.roleName !== 'Employee';
  if (isHrAction) {
    // Rule 2: when any action taken against any ticket by hr team should be notified to user only not the team
    await notificationService.notifyMany([
      { ticketId, employeeId: ticket.EmployeeID, type: 'TICKET_REOPENED', text: `Ticket ${ticket.TicketNumber} has been reopened. Remarks: ${remarks || ''}` }
    ]);
  } else {
    await notificationService.notifyMany([
      { ticketId, employeeId: ticket.EmployeeID, type: 'TICKET_REOPENED', text: `Ticket ${ticket.TicketNumber} has been reopened. Remarks: ${remarks || ''}` },
      ticket.AssignedTo && { ticketId, employeeId: ticket.AssignedTo, type: 'TICKET_REOPENED', text: `Ticket ${ticket.TicketNumber} has been reopened. Remarks: ${remarks || ''}` }
    ].filter(Boolean));
  }
  return ticketRepository.findById(ticketId);
}

async function addAttachment(ticketId, file, user) {
  await getTicket(ticketId, user);
  await ticketRepository.addAttachment({
    ticketId,
    fileName: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    fileSize: file.size,
    filePath: file.path,
    uploadedBy: user.employeeId
  });
  await auditService.record(user.employeeId, 'Attachment Uploaded', 'TicketAttachments', ticketId, { file: file.originalname });
  return ticketRepository.attachments(ticketId);
}

async function getHistory(ticketId, user) {
  await getTicket(ticketId, user);
  return ticketRepository.history(ticketId);
}

async function requestClose(ticketId, { remarks }, user) {
  const ticket = await getTicket(ticketId, user);
  await ticketRepository.requestClose(ticketId, user.employeeId, remarks || 'Requested direct closure');
  const superior = await employeeRepository.findAvailableByRole(5) || await employeeRepository.findAvailableByRole(3);
  if (superior) {
    await notificationService.notify({
      ticketId,
      employeeId: superior.EmployeeID,
      type: 'CLOSE_APPROVAL_REQUEST',
      text: `User ${user.employeeId} has requested direct closure approval for Ticket ${ticket.TicketNumber}. Remarks: ${remarks}`,
      emailSubject: `Direct Closure Approval Request - Ticket ${ticket.TicketNumber}`
    });
  }
  return ticketRepository.findById(ticketId);
}

async function approveClose(ticketId, { remarks }, user) {
  if (!['HR Head', 'HR Manager'].includes(user.roleName)) throw new AppError('Only HR Managers and Heads can approve direct closure.', 403);
  const ticket = await getTicket(ticketId, user);
  await ticketRepository.approveClose(ticketId, user.employeeId, remarks || 'Approved direct closure');
  
  await notificationService.notify({
    ticketId,
    employeeId: ticket.EmployeeID,
    type: 'CLOSE_APPROVAL_APPROVED',
    text: `Direct closure approval for Ticket ${ticket.TicketNumber} has been approved. You can now close the ticket.`,
    emailSubject: `Direct Closure Approved - Ticket ${ticket.TicketNumber}`
  });
  return ticketRepository.findById(ticketId);
}

module.exports = { 
  createTicket, listTickets, getTicket, changeStatus, reassign, reopen, 
  addAttachment, getHistory, requestClose, approveClose 
};
