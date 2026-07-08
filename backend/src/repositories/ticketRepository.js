const { query, transaction } = require('../config/db');
const { buildTicketNumber } = require('../utils/ticketNumber');

const ticketSelect = `
  SELECT t.*, e.EmployeeName, e.Email, c.CategoryName, s.SubCategoryName,
         p.PriorityName, p.ResponseSLAHours, p.ResolutionSLAHours, st.StatusName,
         assignee.EmployeeName AS AssignedToName,
         f.FeedbackID, f.Rating AS FeedbackRating, f.Comments AS FeedbackComments
  FROM Tickets t
  JOIN Employees e ON e.EmployeeID = t.EmployeeID
  JOIN Categories c ON c.CategoryID = t.CategoryID
  JOIN SubCategories s ON s.SubCategoryID = t.SubCategoryID
  JOIN Priorities p ON p.PriorityID = t.PriorityID
  JOIN TicketStatus st ON st.StatusID = t.StatusID
  LEFT JOIN Employees assignee ON assignee.EmployeeID = t.AssignedTo
  LEFT JOIN Feedback f ON f.TicketID = t.TicketID
`;

async function nextSequenceForYear(year, conn) {
  const sql = `SELECT MAX(CAST(SUBSTRING(TicketNumber, 9) AS UNSIGNED)) AS maxSeq
               FROM Tickets WHERE TicketNumber LIKE :prefix`;
  const [rows] = await conn.execute(sql, { prefix: `HR-${year}-%` });
  return (rows[0].maxSeq || 0) + 1;
}

async function createTicket(data, history) {
  return transaction(async (conn) => {
    const sequence = await nextSequenceForYear(new Date().getFullYear(), conn);
    const ticketNumber = buildTicketNumber(sequence);
    const [result] = await conn.execute(
      `INSERT INTO Tickets(TicketNumber, EmployeeID, CategoryID, SubCategoryID, PriorityID, Subject, Description,
        AssignedTo, StatusID, ResponseDue, ResolutionDue)
       VALUES(:ticketNumber, :employeeId, :categoryId, :subCategoryId, :priorityId, :subject, :description,
        :assignedTo, :statusId, :responseDue, :resolutionDue)`,
      { ...data, ticketNumber }
    );
    const ticketId = result.insertId;
    await conn.execute(
      `INSERT INTO TicketHistory(TicketID, OldStatus, NewStatus, ChangedBy, Remarks)
       VALUES(:ticketId, NULL, :statusId, :changedBy, :remarks)`,
      { ticketId, statusId: data.statusId, changedBy: history.changedBy, remarks: history.remarks }
    );
    return { ticketId, ticketNumber };
  });
}

async function findById(ticketId) {
  const rows = await query(`${ticketSelect} WHERE t.TicketID = :ticketId`, { ticketId });
  return rows[0] || null;
}

async function findByNumber(ticketNumber) {
  const rows = await query(`${ticketSelect} WHERE t.TicketNumber = :ticketNumber`, { ticketNumber });
  return rows[0] || null;
}

async function list(filters) {
  const where = [];
  const params = { ...filters, search: `%${filters.search || ''}%` };
  if (filters.employeeId) where.push('t.EmployeeID = :employeeId');
  if (filters.assignedTo) where.push('t.AssignedTo = :assignedTo');
  if (filters.statusId) where.push('t.StatusID = :statusId');
  if (filters.categoryId) where.push('t.CategoryID = :categoryId');
  if (filters.priorityId) where.push('t.PriorityID = :priorityId');
  if (filters.fromDate) where.push('DATE(t.CreatedDate) >= :fromDate');
  if (filters.toDate) where.push('DATE(t.CreatedDate) <= :toDate');
  if (filters.search) where.push('(t.TicketNumber LIKE :search OR t.Subject LIKE :search OR e.EmployeeName LIKE :search)');
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = await query(
    `${ticketSelect} ${whereSql} ORDER BY t.${filters.sortBy} ${filters.sortOrder} LIMIT :limit OFFSET :offset`,
    params
  );
  const count = await query(
    `SELECT COUNT(*) total FROM Tickets t JOIN Employees e ON e.EmployeeID = t.EmployeeID ${whereSql}`,
    params
  );
  return { rows, total: count[0].total };
}

async function updateStatus({ ticketId, newStatusId, changedBy, remarks, assignedTo = undefined }) {
  return transaction(async (conn) => {
    const [existingRows] = await conn.execute('SELECT * FROM Tickets WHERE TicketID = :ticketId FOR UPDATE', { ticketId });
    const ticket = existingRows[0];
    const updateParts = ['StatusID = :newStatusId'];
    if (assignedTo !== undefined) updateParts.push('AssignedTo = :assignedTo');
    if ([2, 3].includes(Number(newStatusId))) updateParts.push('FirstResponseDate = COALESCE(FirstResponseDate, NOW())');
    if (Number(newStatusId) === 5) updateParts.push('ResolvedDate = NOW()');
    if (Number(newStatusId) === 6) updateParts.push('ClosedDate = NOW()');
    if (Number(newStatusId) === 7) updateParts.push('ClosedDate = NULL, ResolvedDate = NULL');
    await conn.execute(`UPDATE Tickets SET ${updateParts.join(', ')} WHERE TicketID = :ticketId`, {
      ticketId, newStatusId, assignedTo
    });
    await conn.execute(
      `INSERT INTO TicketHistory(TicketID, OldStatus, NewStatus, ChangedBy, Remarks)
       VALUES(:ticketId, :oldStatus, :newStatus, :changedBy, :remarks)`,
      { ticketId, oldStatus: ticket.StatusID, newStatus: newStatusId, changedBy, remarks }
    );
  });
}

async function addAttachment(file) {
  await query(
    `INSERT INTO TicketAttachments(TicketID, FileName, OriginalName, MimeType, FileSize, FilePath, UploadedBy)
     VALUES(:ticketId, :fileName, :originalName, :mimeType, :fileSize, :filePath, :uploadedBy)`,
    file
  );
}

async function attachments(ticketId) {
  return query('SELECT * FROM TicketAttachments WHERE TicketID = :ticketId ORDER BY UploadedDate DESC', { ticketId });
}

async function history(ticketId) {
  return query(
    `SELECT h.*, os.StatusName OldStatusName, ns.StatusName NewStatusName, e.EmployeeName ChangedByName
     FROM TicketHistory h
     LEFT JOIN TicketStatus os ON os.StatusID = h.OldStatus
     LEFT JOIN TicketStatus ns ON ns.StatusID = h.NewStatus
     LEFT JOIN Employees e ON e.EmployeeID = h.ChangedBy
     WHERE h.TicketID = :ticketId ORDER BY h.ChangedDate DESC`,
    { ticketId }
  );
}

async function addEscalation({ ticketId, level, escalatedTo, reason }) {
  await query(
    `INSERT INTO Escalations(TicketID, EscalationLevel, EscalatedTo, Reason)
     VALUES(:ticketId, :level, :escalatedTo, :reason)`,
    { ticketId, level, escalatedTo, reason }
  );
}

async function slaCandidates(warningMinutes) {
  return query(
    `SELECT * FROM Tickets
     WHERE StatusID NOT IN (5,6)
       AND ResolutionDue IS NOT NULL
       AND (
         (ResolutionDue <= NOW() AND SLABreached = FALSE)
         OR
         (ResolutionDue > NOW() AND ResolutionDue <= DATE_ADD(NOW(), INTERVAL :warningMinutes MINUTE) AND SlaWarningSent = FALSE)
       )`,
    { warningMinutes }
  );
}

async function markSlaBreached(ticketId) {
  await query('UPDATE Tickets SET SLABreached = TRUE WHERE TicketID = :ticketId', { ticketId });
}

async function markSlaWarningSent(ticketId) {
  await query('UPDATE Tickets SET SlaWarningSent = TRUE WHERE TicketID = :ticketId', { ticketId });
}

async function resolvedForAutoClose(days) {
  return query(
    `SELECT * FROM Tickets WHERE StatusID = 5 AND ResolvedDate <= DATE_SUB(NOW(), INTERVAL :days DAY)`,
    { days }
  );
}

async function requestClose(ticketId, changedBy, remarks) {
  return transaction(async (conn) => {
    await conn.execute('UPDATE Tickets SET CloseApprovalPending = 1, CloseApproved = 0 WHERE TicketID = :ticketId', { ticketId });
    await conn.execute(
      `INSERT INTO TicketHistory(TicketID, OldStatus, NewStatus, ChangedBy, Remarks)
       VALUES(:ticketId, NULL, NULL, :changedBy, :remarks)`,
      { ticketId, changedBy, remarks }
    );
  });
}

async function approveClose(ticketId, changedBy, remarks) {
  return transaction(async (conn) => {
    await conn.execute('UPDATE Tickets SET CloseApproved = 1, CloseApprovalPending = 0 WHERE TicketID = :ticketId', { ticketId });
    await conn.execute(
      `INSERT INTO TicketHistory(TicketID, OldStatus, NewStatus, ChangedBy, Remarks)
       VALUES(:ticketId, NULL, NULL, :changedBy, :remarks)`,
      { ticketId, changedBy, remarks }
    );
  });
}

module.exports = {
  nextSequenceForYear, createTicket, findById, findByNumber, list, updateStatus,
  addAttachment, attachments, history, addEscalation, slaCandidates, markSlaBreached, resolvedForAutoClose,
  requestClose, approveClose, markSlaWarningSent
};
