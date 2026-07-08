const { query } = require('../config/db');

async function create({ ticketId, employeeId, type, text, channel = 'in_app' }) {
  await query(
    `INSERT INTO Notifications(TicketID, EmployeeID, NotificationType, NotificationText, Channel)
     VALUES(:ticketId, :employeeId, :type, :text, :channel)`,
    { ticketId, employeeId, type, text, channel }
  );
}

async function list(employeeId, onlyUnread = false) {
  return query(
    `SELECT * FROM Notifications
     WHERE EmployeeID = :employeeId AND (:onlyUnread = FALSE OR IsRead = FALSE)
     ORDER BY SentDate DESC LIMIT 100`,
    { employeeId, onlyUnread }
  );
}

async function markRead(notificationId, employeeId) {
  await query(
    'UPDATE Notifications SET IsRead = TRUE WHERE NotificationID = :notificationId AND EmployeeID = :employeeId',
    { notificationId, employeeId }
  );
}

module.exports = { create, list, markRead };
