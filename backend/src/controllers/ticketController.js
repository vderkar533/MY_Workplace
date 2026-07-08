const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/apiResponse');
const { getPagination, getSort } = require('../utils/pagination');
const ticketService = require('../services/ticketService');

exports.create = asyncHandler(async (req, res) => {
  const ticket = await ticketService.createTicket(req.body, req.user);
  created(res, ticket, 'Ticket created');
});

exports.list = asyncHandler(async (req, res) => {
  const page = getPagination(req.query);
  const sort = getSort(req.query, ['CreatedDate', 'UpdatedDate', 'ResolutionDue', 'TicketID']);
  const result = await ticketService.listTickets({ ...req.query, ...page, ...sort }, req.user);
  success(res, result.rows, 'Tickets fetched', 200, { page: page.page, limit: page.limit, total: result.total });
});

exports.get = asyncHandler(async (req, res) => success(res, await ticketService.getTicket(req.params.id, req.user)));

exports.updateStatus = asyncHandler(async (req, res) => {
  success(res, await ticketService.changeStatus(req.params.id, req.body, req.user), 'Ticket status updated');
});

exports.reassign = asyncHandler(async (req, res) => {
  success(res, await ticketService.reassign(req.params.id, req.body, req.user), 'Ticket reassigned');
});

exports.reopen = asyncHandler(async (req, res) => {
  success(res, await ticketService.reopen(req.params.id, req.body.remarks, req.user), 'Ticket reopened');
});

exports.upload = asyncHandler(async (req, res) => {
  success(res, await ticketService.addAttachment(req.params.id, req.file, req.user), 'Attachment uploaded');
});

exports.history = asyncHandler(async (req, res) => {
  success(res, await ticketService.getHistory(req.params.id, req.user), 'Ticket history fetched');
});

exports.requestClose = asyncHandler(async (req, res) => {
  success(res, await ticketService.requestClose(req.params.id, req.body, req.user), 'Direct closure request submitted');
});

exports.approveClose = asyncHandler(async (req, res) => {
  success(res, await ticketService.approveClose(req.params.id, req.body, req.user), 'Direct closure request approved');
});

exports.publicClose = asyncHandler(async (req, res) => {
  const jwt = require('jsonwebtoken');
  const env = require('../config/env');
  const { query } = require('../config/db');
  const { token } = req.query;
  
  const renderHtmlPage = (title, message, isSuccess) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          background-color: #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
          margin: 0;
        }
        .card {
          background-color: #ffffff;
          padding: 40px;
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
          text-align: center;
          max-width: 440px;
          width: 100%;
        }
        .icon {
          font-size: 64px;
          margin-bottom: 24px;
          display: inline-block;
          color: ${isSuccess ? '#10b981' : '#ef4444'};
        }
        h1 {
          color: #0f172a;
          font-size: 24px;
          margin: 0 0 12px 0;
          font-weight: 800;
        }
        p {
          color: #64748b;
          font-size: 15px;
          line-height: 1.6;
          margin: 0;
        }
        .brand {
          margin-top: 32px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
          color: #b91c1c;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon">${isSuccess ? '✓' : '✗'}</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="brand">MY WORKPLACE</div>
      </div>
    </body>
    </html>
  `;

  if (!token) {
    return res.status(400).send(renderHtmlPage('Invalid Link', 'No ticket closure token provided.', false));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwt.secret);
  } catch (error) {
    return res.status(400).send(renderHtmlPage('Link Expired or Invalid', 'This ticket closure link is invalid or has expired.', false));
  }

  const { ticketId } = decoded;
  if (!ticketId) {
    return res.status(400).send(renderHtmlPage('Invalid Action', 'The token does not specify a valid action.', false));
  }

  // Fetch ticket details
  const ticketRows = await query('SELECT * FROM Tickets WHERE TicketID = :ticketId', { ticketId });
  const ticket = ticketRows[0];
  if (!ticket) {
    return res.status(404).send(renderHtmlPage('Not Found', 'The requested ticket does not exist.', false));
  }

  // Fetch StatusName of ticket
  const statusRows = await query('SELECT StatusName FROM TicketStatus WHERE StatusID = :statusId', { statusId: ticket.StatusID });
  const statusName = statusRows[0]?.StatusName;

  if (statusName === 'Closed') {
    return res.status(200).send(renderHtmlPage('Already Closed', `Ticket #${ticket.TicketNumber} is already closed in the system.`, true));
  }

  // Update ticket to Closed (StatusID = 6)
  await query(`
    UPDATE Tickets 
    SET StatusID = 6, 
        CloseApproved = 1, 
        CloseApprovalPending = 0, 
        ClosedDate = CURRENT_TIMESTAMP 
    WHERE TicketID = :ticketId
  `, { ticketId });

  // Record Ticket History
  await query(`
    INSERT INTO TicketHistory(TicketID, OldStatus, NewStatus, ChangedBy, Remarks)
    VALUES(:ticketId, :oldStatus, 6, 'Email Link', 'Ticket directly closed and approved via email link.')
  `, { ticketId, oldStatus: ticket.StatusID });

  // Send notifications
  const notificationService = require('../services/notificationService');
  
  await notificationService.notify({
    ticketId: ticket.TicketID,
    employeeId: ticket.EmployeeID,
    type: 'TICKET_CLOSED',
    text: `Ticket ${ticket.TicketNumber} has been approved and closed via direct email approval.`,
    emailSubject: `Ticket Closed - ${ticket.TicketNumber}`
  });

  // Notified to user only, not the HR team/assignee per routing rules.

  try {
    await notificationService.sendCsatRatingMail(ticket.TicketID);
  } catch (err) {
    console.error('Failed to send CSAT email:', err);
  }

  return res.status(200).send(renderHtmlPage('Ticket Closed', `Ticket #${ticket.TicketNumber} has been successfully closed.`, true));
});

exports.publicRate = asyncHandler(async (req, res) => {
  const jwt = require('jsonwebtoken');
  const env = require('../config/env');
  const { query } = require('../config/db');
  const { token, rating } = req.query;

  const renderHtmlPage = (title, content, isSuccess) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          background-color: #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
          margin: 0;
        }
        .card {
          background-color: #ffffff;
          padding: 40px;
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
          text-align: center;
          max-width: 440px;
          width: 100%;
        }
        .icon {
          font-size: 64px;
          margin-bottom: 20px;
          display: inline-block;
          color: ${isSuccess ? '#10b981' : '#ef4444'};
        }
        h1 {
          color: #0f172a;
          font-size: 24px;
          margin: 0 0 12px 0;
          font-weight: 800;
        }
        p {
          color: #64748b;
          font-size: 15px;
          line-height: 1.6;
          margin: 0;
        }
        .brand {
          margin-top: 32px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
          color: #b91c1c;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon">${isSuccess ? '★' : '✗'}</div>
        <h1>${title}</h1>
        <div style="margin-top: 16px;">${content}</div>
        <div class="brand">MY WORKPLACE</div>
      </div>
    </body>
    </html>
  `;

  if (!token) {
    return res.status(400).send(renderHtmlPage('Invalid Link', '<p>No feedback token provided.</p>', false));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwt.secret);
  } catch (error) {
    return res.status(400).send(renderHtmlPage('Link Expired or Invalid', '<p>This feedback link is invalid or has expired.</p>', false));
  }

  const { ticketId } = decoded;
  if (!ticketId) {
    return res.status(400).send(renderHtmlPage('Invalid Action', '<p>The token does not specify a valid action.</p>', false));
  }

  // Fetch ticket details
  const ticketRows = await query('SELECT * FROM Tickets WHERE TicketID = :ticketId', { ticketId });
  const ticket = ticketRows[0];
  if (!ticket) {
    return res.status(404).send(renderHtmlPage('Not Found', '<p>The requested ticket does not exist.</p>', false));
  }

  // Check if feedback already exists
  const feedbackRows = await query('SELECT * FROM Feedback WHERE TicketID = :ticketId', { ticketId });
  let feedback = feedbackRows[0];

  const ratingVal = parseInt(rating, 10);
  if (!feedback && ratingVal >= 1 && ratingVal <= 5) {
    // Insert feedback record
    await query(`
      INSERT INTO Feedback(TicketID, Rating, Comments)
      VALUES(:ticketId, :ratingVal, NULL)
    `, { ticketId, ratingVal });
    
    // Update ticket's FeedbackID in database
    const insertRes = await query('SELECT LAST_INSERT_ID() AS id');
    const feedbackId = insertRes[0]?.id;
    if (feedbackId) {
      await query('UPDATE Tickets SET FeedbackID = :feedbackId WHERE TicketID = :ticketId', { feedbackId, ticketId });
    }
  }

  const currentRating = feedback ? feedback.Rating : ratingVal;

  const ratingNames = { 1: 'Poor 😞', 2: 'Fair 😐', 3: 'Good 🙂', 4: 'Very Good 😃', 5: 'Excellent 😄' };
  const ratingName = ratingNames[currentRating] || `${currentRating}/5`;

  if (feedback && feedback.Comments) {
    return res.status(200).send(renderHtmlPage('Feedback Submitted', `<p>Thank you! Your feedback of <strong>${ratingName}</strong> has been recorded.</p>`, true));
  }

  const commentFormHtml = `
    <p>You rated Ticket #${ticket.TicketNumber} as <strong>${ratingName}</strong>.</p>
    <p style="margin-top: 8px;">Would you like to share any additional comments or suggestions?</p>
    <form action="/api/tickets/public-rate-comment" method="POST" style="margin-top: 16px;">
      <input type="hidden" name="token" value="${token}" />
      <textarea name="comments" placeholder="Write comments (optional)..." rows="4" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; font-family: inherit; font-size: 14px; box-sizing: border-box; resize: vertical;"></textarea>
      <button type="submit" style="background-color: #b91c1c; color: #ffffff; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; font-size: 14px; margin-top: 16px; cursor: pointer; width: 100%;">Submit Comments</button>
    </form>
  `;

  return res.status(200).send(renderHtmlPage('Submit Comments', commentFormHtml, true));
});

exports.publicRateComment = asyncHandler(async (req, res) => {
  const jwt = require('jsonwebtoken');
  const env = require('../config/env');
  const { query } = require('../config/db');
  const { token, comments } = req.body;

  const renderHtmlPage = (title, message, isSuccess) => `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          background-color: #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
          margin: 0;
        }
        .card {
          background-color: #ffffff;
          padding: 40px;
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
          text-align: center;
          max-width: 440px;
          width: 100%;
        }
        .icon {
          font-size: 64px;
          margin-bottom: 20px;
          display: inline-block;
          color: ${isSuccess ? '#10b981' : '#ef4444'};
        }
        h1 {
          color: #0f172a;
          font-size: 24px;
          margin: 0 0 12px 0;
          font-weight: 800;
        }
        p {
          color: #64748b;
          font-size: 15px;
          line-height: 1.6;
          margin: 0;
        }
        .brand {
          margin-top: 32px;
          padding-top: 20px;
          border-top: 1px solid #e2e8f0;
          color: #b91c1c;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon">${isSuccess ? '✓' : '✗'}</div>
        <h1>${title}</h1>
        <p>${message}</p>
        <div class="brand">MY WORKPLACE</div>
      </div>
    </body>
    </html>
  `;

  if (!token) {
    return res.status(400).send(renderHtmlPage('Invalid Request', 'Missing request token.', false));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwt.secret);
  } catch (error) {
    return res.status(400).send(renderHtmlPage('Link Expired or Invalid', 'This link has expired.', false));
  }

  const { ticketId } = decoded;
  if (!ticketId) {
    return res.status(400).send(renderHtmlPage('Invalid Request', 'Invalid token claims.', false));
  }

  // Update comments in Feedback
  await query('UPDATE Feedback SET Comments = :comments WHERE TicketID = :ticketId', { comments: comments || '', ticketId });

  return res.status(200).send(renderHtmlPage('Comments Submitted', 'Thank you! Your comments have been saved successfully.', true));
});
