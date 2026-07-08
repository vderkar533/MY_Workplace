const { query } = require('../config/db');

const baseSelect = `
  SELECT e.*, r.RoleName AS roleName
  FROM Employees e
  LEFT JOIN Roles r ON r.RoleID = e.RoleID
`;

async function findById(employeeId) {
  const rows = await query(`${baseSelect} WHERE e.EmployeeID = :employeeId`, { employeeId });
  return rows[0] || null;
}

async function findByEmail(email) {
  const rows = await query(`${baseSelect} WHERE e.Email = :email`, { email });
  return rows[0] || null;
}

async function upsert(employee) {
  const params = {
    EmployeeID: employee.EmployeeID,
    EmployeeName: employee.EmployeeName,
    Email: employee.Email || null,
    Mobile: employee.Mobile || null,
    DepartmentName: employee.DepartmentName || null,
    GradeCode: employee.GradeCode || null,
    GradeTitle: employee.GradeTitle || null,
    RoleID: employee.RoleID,
    IsActive: employee.IsActive ?? true,
    PasswordHash: employee.PasswordHash || null
  };
  await query(
    `INSERT INTO Employees(EmployeeID, EmployeeName, Email, Mobile, DepartmentName, GradeCode, GradeTitle, RoleID, IsActive, PasswordHash)
     VALUES(:EmployeeID, :EmployeeName, :Email, :Mobile, :DepartmentName, :GradeCode, :GradeTitle, :RoleID, :IsActive, :PasswordHash)
     ON DUPLICATE KEY UPDATE
       EmployeeName = VALUES(EmployeeName),
       Email = VALUES(Email),
       Mobile = VALUES(Mobile),
       DepartmentName = VALUES(DepartmentName),
       GradeCode = VALUES(GradeCode),
       GradeTitle = VALUES(GradeTitle),
       RoleID = COALESCE(Employees.RoleID, VALUES(RoleID)),
       IsActive = VALUES(IsActive),
       PasswordHash = COALESCE(VALUES(PasswordHash), Employees.PasswordHash)`,
    params
  );
  return findById(employee.EmployeeID);
}

async function list({ search, roleId, isActive, limit, offset, excludeRoleIds }) {
  const params = { search: `%${search || ''}%`, roleId, isActive, limit, offset };
  const where = [];
  if (search) where.push('(e.EmployeeName LIKE :search OR e.Email LIKE :search OR e.EmployeeID LIKE :search)');
  if (roleId) where.push('e.RoleID = :roleId');
  if (isActive !== undefined) where.push('e.IsActive = :isActive');

  if (excludeRoleIds) {
    const ids = typeof excludeRoleIds === 'string'
      ? excludeRoleIds.split(',').map(id => id.trim()).filter(Boolean)
      : Array.isArray(excludeRoleIds) ? excludeRoleIds : [];
    if (ids.length) {
      const conditions = [];
      ids.forEach((id, idx) => {
        const paramKey = `excludeRoleId_${idx}`;
        params[paramKey] = Number(id) || id;
        conditions.push(`e.RoleID != :${paramKey}`);
      });
      where.push(`(${conditions.join(' AND ')})`);
    }
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = await query(`${baseSelect} ${whereSql} ORDER BY e.CreatedDate DESC LIMIT :limit OFFSET :offset`, params);
  const count = await query(`SELECT COUNT(*) total FROM Employees e ${whereSql}`, params);
  return { rows, total: count[0].total };
}

async function findAvailableByRole(roleId) {
  const rows = await query(
    `SELECT e.EmployeeID FROM Employees e
     WHERE e.RoleID = :roleId AND e.IsActive = TRUE
     ORDER BY e.EmployeeID LIMIT 1`,
    { roleId }
  );
  return rows[0] || null;
}

async function remove(employeeId) {
  await query('UPDATE Employees SET IsActive = FALSE WHERE EmployeeID = :employeeId', { employeeId });
}

async function permanentlyDelete(employeeId) {
  await query('DELETE FROM Employees WHERE EmployeeID = :employeeId', { employeeId });
}

async function updatePassword(employeeId, passwordHash) {
  await query('UPDATE Employees SET PasswordHash = :passwordHash WHERE EmployeeID = :employeeId', { employeeId, passwordHash });
}

module.exports = { findById, findByEmail, upsert, list, findAvailableByRole, remove, permanentlyDelete, updatePassword };
