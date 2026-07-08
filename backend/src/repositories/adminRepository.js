const { query } = require('../config/db');

async function createCategory(name) {
  const result = await query('INSERT INTO Categories(CategoryName) VALUES(:name)', { name });
  return result.insertId;
}

async function updateCategory(id, data) {
  await query('UPDATE Categories SET CategoryName = COALESCE(:name, CategoryName), IsActive = COALESCE(:isActive, IsActive) WHERE CategoryID = :id', {
    id, name: data.name || null, isActive: data.isActive
  });
}

async function createSubCategory(data) {
  const result = await query(
    'INSERT INTO SubCategories(CategoryID, SubCategoryName, PriorityID) VALUES(:categoryId, :name, :priorityId)',
    data
  );
  return result.insertId;
}

async function upsertWorkflow(data) {
  await query(
    `INSERT INTO WorkflowAssignment(CategoryID, SubCategoryID, AssignedRoleID, AssignedEmployeeID, 
                                   EscalationRoleID, EscalationEmployeeID, EscalationRoleID2, EscalationEmployeeID2, 
                                   IsApprovalRequired, IsActive)
     VALUES(:categoryId, :subCategoryId, :assignedRoleId, :assignedEmployeeId, 
            :escalationRoleId, :escalationEmployeeId, :escalationRoleId2, :escalationEmployeeId2, 
            :isApprovalRequired, :isActive)
     ON DUPLICATE KEY UPDATE AssignedRoleID=VALUES(AssignedRoleID), AssignedEmployeeID=VALUES(AssignedEmployeeID),
       EscalationRoleID=VALUES(EscalationRoleID), EscalationEmployeeID=VALUES(EscalationEmployeeID),
       EscalationRoleID2=VALUES(EscalationRoleID2), EscalationEmployeeID2=VALUES(EscalationEmployeeID2),
       IsApprovalRequired=VALUES(IsApprovalRequired), IsActive=VALUES(IsActive)`,
    data
  );
}

async function upsertConfig(key, value, description) {
  await query(
    `INSERT INTO SystemConfig(ConfigKey, ConfigValue, Description) VALUES(:key, :value, :description)
     ON DUPLICATE KEY UPDATE ConfigValue = VALUES(ConfigValue), Description = VALUES(Description)`,
    { key, value, description }
  );
}

async function listWorkflows() {
  const rows = await query(`
    SELECT w.*, 
           c.CategoryName AS categoryName, 
           s.SubCategoryName AS subCategoryName, 
           r.RoleName AS assignedRoleName, 
           er.RoleName AS escalationRoleName, 
           er2.RoleName AS escalationRoleName2,
           e.EmployeeName AS assignedEmployeeName,
           ee.EmployeeName AS escalationEmployeeName,
           ee2.EmployeeName AS escalationEmployeeName2
    FROM WorkflowAssignment w
    JOIN Categories c ON c.CategoryID = w.CategoryID
    JOIN SubCategories s ON s.SubCategoryID = w.SubCategoryID
    LEFT JOIN Roles r ON r.RoleID = w.AssignedRoleID
    LEFT JOIN Roles er ON er.RoleID = w.EscalationRoleID
    LEFT JOIN Roles er2 ON er2.RoleID = w.EscalationRoleID2
    LEFT JOIN Employees e ON e.EmployeeID = w.AssignedEmployeeID
    LEFT JOIN Employees ee ON ee.EmployeeID = w.EscalationEmployeeID
    LEFT JOIN Employees ee2 ON ee2.EmployeeID = w.EscalationEmployeeID2
    ORDER BY c.CategoryName, s.SubCategoryName
  `);
  return rows;
}

async function deleteWorkflow(id) {
  await query('DELETE FROM WorkflowAssignment WHERE WorkflowID = :id', { id });
}

module.exports = { createCategory, updateCategory, createSubCategory, upsertWorkflow, upsertConfig, listWorkflows, deleteWorkflow };
