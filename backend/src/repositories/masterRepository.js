const { query } = require('../config/db');

async function roles() {
  return query('SELECT * FROM Roles ORDER BY RoleID');
}

async function categories() {
  return query('SELECT * FROM Categories WHERE IsActive = TRUE ORDER BY CategoryName');
}

async function subCategories(categoryId) {
  return query(
    `SELECT s.*, p.PriorityName, p.ResponseSLAHours, p.ResolutionSLAHours
     FROM SubCategories s JOIN Priorities p ON p.PriorityID = s.PriorityID
     WHERE s.IsActive = TRUE AND (:categoryId IS NULL OR s.CategoryID = :categoryId)
     ORDER BY s.SubCategoryName`,
    { categoryId: categoryId || null }
  );
}

async function statuses() {
  return query('SELECT * FROM TicketStatus ORDER BY StatusID');
}

async function priorities() {
  return query('SELECT * FROM Priorities ORDER BY PriorityID');
}

async function statusId(name) {
  const rows = await query('SELECT StatusID FROM TicketStatus WHERE StatusName = :name', { name });
  return rows[0]?.StatusID;
}

async function getSubCategoryWithPriority(subCategoryId) {
  const rows = await query(
    `SELECT s.*, p.PriorityName, p.ResponseSLAHours, p.ResolutionSLAHours
     FROM SubCategories s JOIN Priorities p ON p.PriorityID = s.PriorityID
     WHERE s.SubCategoryID = :subCategoryId AND s.IsActive = TRUE`,
    { subCategoryId }
  );
  return rows[0] || null;
}

async function configValue(key, fallback) {
  const rows = await query('SELECT ConfigValue FROM SystemConfig WHERE ConfigKey = :key', { key });
  return rows[0]?.ConfigValue ?? fallback;
}

module.exports = { roles, categories, subCategories, statuses, priorities, statusId, getSubCategoryWithPriority, configValue };
