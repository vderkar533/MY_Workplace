const { query } = require('../config/db');
const employeeRepository = require('../repositories/employeeRepository');

async function resolveAssignee(categoryId, subCategoryId) {
  const rows = await query(
    `SELECT * FROM WorkflowAssignment
     WHERE CategoryID = :categoryId AND SubCategoryID = :subCategoryId AND IsActive = TRUE`,
    { categoryId, subCategoryId }
  );
  const workflow = rows[0];
  if (!workflow) return null;
  if (workflow.AssignedEmployeeID) return workflow.AssignedEmployeeID;
  const employee = await employeeRepository.findAvailableByRole(workflow.AssignedRoleID || 2);
  return employee?.EmployeeID || null;
}

module.exports = { resolveAssignee };
