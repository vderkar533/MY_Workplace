const notificationRepository = require('../repositories/notificationRepository');
const employeeRepository = require('../repositories/employeeRepository');
const ticketRepository = require('../repositories/ticketRepository');
const emailService = require('./emailService');

function buildHtmlTemplate(text, ticket, type) {
  const statusColors = {
    'Open': '#17a2b8',
    'Assigned': '#007bff',
    'In Progress': '#ffc107',
    'On Hold': '#6c757d',
    'Resolved': '#28a745',
    'Closed': '#343a40',
    'Reopened': '#dc3545'
  };
  const statusColor = statusColors[ticket.StatusName] || '#1f4e78';

  let actionButtonHtml = '';
  if (type === 'CLOSE_APPROVAL_REQUEST') {
    const jwt = require('jsonwebtoken');
    const env = require('../config/env');
    const token = jwt.sign(
      { ticketId: ticket.TicketID, action: 'close' },
      env.jwt.secret,
      { expiresIn: '7d' }
    );
    const closeUrl = `${env.appUrl}/api/tickets/public-close?token=${token}`;
    
    actionButtonHtml = `
      <div style="text-align: center; margin: 32px 0 16px 0;">
        <a href="${closeUrl}" style="background-color: #b91c1c; color: #ffffff; padding: 12px 32px; border-radius: 6px; font-weight: bold; text-decoration: none; font-size: 15px; display: inline-block; box-shadow: 0 4px 6px rgba(185, 28, 28, 0.15); text-transform: uppercase; letter-spacing: 0.5px;">
          Close Ticket
        </a>
      </div>
    `;
  }

  const contentHtml = `
    <p style="font-size: 15px; color: #475569; margin-bottom: 24px;">${text}</p>
    
    <div style="background-color: #f8fafc; border-left: 4px solid #0f172a; padding: 20px; margin: 24px 0; border-radius: 0 6px 6px 0; border: 1px solid #e2e8f0; border-left-width: 4px;">
      <h4 style="margin: 0 0 12px 0; font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">Ticket Information</h4>
      <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; width: 130px; vertical-align: top;">Ticket ID:</td>
          <td style="padding: 6px 0; color: #1e293b; font-weight: 600;">#${ticket.TicketNumber}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; vertical-align: top;">Subject:</td>
          <td style="padding: 6px 0; color: #1e293b;">${ticket.Subject}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; vertical-align: top;">Current Status:</td>
          <td style="padding: 6px 0; color: #ffffff; vertical-align: top;">
            <span style="background-color: ${statusColor}; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; display: inline-block;">
              ${ticket.StatusName}
            </span>
          </td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; vertical-align: top;">Priority:</td>
          <td style="padding: 6px 0; color: #1e293b; font-weight: 500;">${ticket.PriorityName}</td>
        </tr>
      </table>
    </div>
    
    ${actionButtonHtml}
  `;

  return emailService.buildAttractiveEmailHtml({
    title: 'Ticket Notification',
    greeting: 'Dear Sir/Mam,',
    contentHtml
  });
}

async function notify({ ticketId, employeeId, type, text, emailSubject }) {
  await notificationRepository.create({ ticketId, employeeId, type, text, channel: 'in_app' });
  const employee = employeeId ? await employeeRepository.findById(employeeId) : null;
  const ticket = ticketId ? await ticketRepository.findById(ticketId) : null;

  if (employee?.Email) {
    const subject = emailSubject || (ticket ? `[Ticket ${ticket.TicketNumber}] ${type.replace(/_/g, ' ')}` : type.replace(/_/g, ' '));
    const html = ticket ? buildHtmlTemplate(text, ticket, type) : null;
    await emailService.sendMail({ to: employee.Email, subject, text, html });
  }
}

async function notifyMany(items) {
  await Promise.all(items.filter(Boolean).map(notify));
}

async function listForUser(employeeId, onlyUnread) {
  return notificationRepository.list(employeeId, onlyUnread);
}

async function markRead(notificationId, employeeId) {
  return notificationRepository.markRead(notificationId, employeeId);
}

async function sendCsatRatingMail(ticketId) {
  const { query } = require('../config/db');
  const jwt = require('jsonwebtoken');
  const env = require('../config/env');

  const ticketRows = await query(`
    SELECT t.*, 
           c.CategoryName, 
           s.SubCategoryName, 
           e.EmployeeName, 
           e.Email,
           ae.EmployeeName AS AssignedEmployeeName
    FROM Tickets t
    LEFT JOIN Categories c ON c.CategoryID = t.CategoryID
    LEFT JOIN SubCategories s ON s.SubCategoryID = t.SubCategoryID
    LEFT JOIN Employees e ON e.EmployeeID = t.EmployeeID
    LEFT JOIN Employees ae ON ae.EmployeeID = t.AssignedTo
    WHERE t.TicketID = :ticketId
  `, { ticketId });
  
  const ticket = ticketRows[0];
  if (!ticket || !ticket.Email) return;

  const token = jwt.sign(
    { ticketId: ticket.TicketID, action: 'rate' },
    env.jwt.secret,
    { expiresIn: '30d' }
  );

  const getRateUrl = (rating) => `${env.appUrl}/api/tickets/public-rate?token=${token}&rating=${rating}`;

  const contentHtml = `
    <p style="font-size: 15px; color: #475569; margin-bottom: 24px;">Your Ticket <strong>#${ticket.TicketNumber}</strong> has been closed. Please take a moment to rate the service quality you received. Your rating is valuable to us.</p>
    
    <div style="background-color: #f8fafc; border-left: 4px solid #0f172a; padding: 20px; margin: 24px 0; border-radius: 0 6px 6px 0; border: 1px solid #e2e8f0; border-left-width: 4px;">
      <h4 style="margin: 0 0 12px 0; font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">Ticket Details</h4>
      <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; width: 130px; vertical-align: top;">Ticket ID:</td>
          <td style="padding: 6px 0; color: #1e293b; font-weight: 600;">#${ticket.TicketNumber}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; vertical-align: top;">Subject:</td>
          <td style="padding: 6px 0; color: #1e293b;">${ticket.Subject}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; vertical-align: top;">Description:</td>
          <td style="padding: 6px 0; color: #1e293b;">${ticket.Description || 'N/A'}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; vertical-align: top;">Category:</td>
          <td style="padding: 6px 0; color: #1e293b;">${ticket.CategoryName || 'N/A'}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; vertical-align: top;">Subcategory:</td>
          <td style="padding: 6px 0; color: #1e293b;">${ticket.SubCategoryName || 'N/A'}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; font-weight: 600; color: #64748b; vertical-align: top;">Resolved By:</td>
          <td style="padding: 6px 0; color: #1e293b;">${ticket.AssignedEmployeeName || 'HR Team'}</td>
        </tr>
      </table>
    </div>

    <p style="font-size: 15px; text-align: center; font-weight: bold; color: #1e293b; margin: 24px 0 12px 0;">Please rate your experience by clicking one of the options below:</p>
    
    <table style="margin: 0 auto 24px auto; border-collapse: collapse;">
      <tr>
        <td style="padding: 5px;">
          <a href="${getRateUrl(1)}" style="background-color: #ef4444; color: #ffffff; padding: 10px 14px; border-radius: 4px; text-decoration: none; font-weight: bold; font-size: 13px; display: inline-block;">1 - Poor</a>
        </td>
        <td style="padding: 5px;">
          <a href="${getRateUrl(2)}" style="background-color: #f97316; color: #ffffff; padding: 10px 14px; border-radius: 4px; text-decoration: none; font-weight: bold; font-size: 13px; display: inline-block;">2 - Fair</a>
        </td>
        <td style="padding: 5px;">
          <a href="${getRateUrl(3)}" style="background-color: #eab308; color: #ffffff; padding: 10px 14px; border-radius: 4px; text-decoration: none; font-weight: bold; font-size: 13px; display: inline-block;">3 - Good</a>
        </td>
        <td style="padding: 5px;">
          <a href="${getRateUrl(4)}" style="background-color: #3b82f6; color: #ffffff; padding: 10px 14px; border-radius: 4px; text-decoration: none; font-weight: bold; font-size: 13px; display: inline-block;">4 - Very Good</a>
        </td>
        <td style="padding: 5px;">
          <a href="${getRateUrl(5)}" style="background-color: #10b981; color: #ffffff; padding: 10px 14px; border-radius: 4px; text-decoration: none; font-weight: bold; font-size: 13px; display: inline-block;">5 - Excellent</a>
        </td>
      </tr>
    </table>
  `;

  const html = emailService.buildAttractiveEmailHtml({
    title: 'CSAT Survey - Ticket Closed',
    greeting: 'Dear Sir/Mam,',
    contentHtml
  });

  await emailService.sendMail({
    to: ticket.Email,
    subject: `CSAT Survey: Please rate the resolution of Ticket #${ticket.TicketNumber}`,
    text: `Hello ${ticket.EmployeeName},\n\nYour Ticket #${ticket.TicketNumber} has been closed. Please rate our service.`,
    html
  });
}

module.exports = { notify, notifyMany, listForUser, markRead, sendCsatRatingMail };
