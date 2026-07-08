const { query } = require('../config/db');

async function metrics(filters = {}) {
  const where = [];
  const params = filters;
  if (filters.employeeId) where.push('t.EmployeeID = :employeeId');
  if (filters.assignedTo) where.push('t.AssignedTo = :assignedTo');
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [counts] = await query(
    `SELECT COUNT(*) total,
      SUM(st.StatusName='Open') open,
      SUM(st.StatusName='Assigned') assigned,
      SUM(st.StatusName='In Progress') inProgress,
      SUM(st.StatusName='Resolved') resolved,
      SUM(st.StatusName='Closed') closed,
      SUM(t.ResolutionDue < NOW() AND st.StatusName NOT IN ('Resolved','Closed')) overdue,
      SUM(DATE(t.CreatedDate) = CURDATE() OR DATE(t.ResolutionDue) = CURDATE()) today,
      SUM(t.ResolutionDue > NOW() AND t.ResolutionDue <= DATE_ADD(NOW(), INTERVAL 60 MINUTE) AND st.StatusName NOT IN ('Resolved','Closed')) nearBreach,
      ROUND(100 * SUM(t.SLABreached = FALSE) / NULLIF(COUNT(*),0), 2) slaCompliance
     FROM Tickets t JOIN TicketStatus st ON st.StatusID = t.StatusID ${whereSql}`,
    params
  );
  const categoryDistribution = await query(
    `SELECT c.CategoryName, COUNT(*) total FROM Tickets t JOIN Categories c ON c.CategoryID=t.CategoryID ${whereSql}
     GROUP BY c.CategoryName ORDER BY total DESC`,
    params
  );
  const [csat] = await query(
    `SELECT COUNT(f.FeedbackID) responses, ROUND(AVG(f.Rating), 2) averageRating
     FROM Feedback f JOIN Tickets t ON t.TicketID=f.TicketID ${whereSql}`,
    params
  );
  const [executivesCount] = await query(
    `SELECT COUNT(DISTINCT e.EmployeeID) AS count FROM Employees e WHERE e.RoleID = 2 AND e.IsActive = TRUE`
  );
  const [employeesCount] = await query(
    `SELECT COUNT(*) AS count FROM Employees WHERE IsActive = TRUE`
  );
  const [auditCount] = await query(
    `SELECT COUNT(*) AS count FROM AuditLog WHERE ActionDate >= DATE_SUB(NOW(), INTERVAL 30 DAY)`
  );
  const [loginCount] = await query(
    `SELECT COUNT(*) AS count FROM AuditLog WHERE ActionPerformed = 'User Logged In' AND ActionDate >= DATE_SUB(NOW(), INTERVAL 30 DAY)`
  );
  const [escalationsCount] = await query(
    `SELECT COUNT(DISTINCT e.TicketID) AS count 
     FROM Escalations e 
     JOIN Tickets t ON t.TicketID = e.TicketID 
     JOIN TicketStatus st ON st.StatusID = t.StatusID 
     WHERE st.StatusName NOT IN ('Resolved', 'Closed')`
  );

  const formattedCounts = {};
  if (counts) {
    for (const key in counts) {
      formattedCounts[key] = counts[key] === null ? null : Number(counts[key]);
    }
  }

  return {
    counts: formattedCounts,
    categoryDistribution: categoryDistribution || [],
    csat: csat || {},
    executivesCount: executivesCount?.count || 0,
    employeesCount: employeesCount?.count || 0,
    auditCount: auditCount?.count || 0,
    loginCount: loginCount?.count || 0,
    escalationsCount: escalationsCount?.count || 0
  };
}

module.exports = { metrics };
