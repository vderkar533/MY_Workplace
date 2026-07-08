const { query } = require('../config/db');

async function record({ userId, action, tableName, recordId, details }) {
  await query(
    `INSERT INTO AuditLog(UserID, ActionPerformed, TableName, RecordID, Details)
     VALUES(:userId, :action, :tableName, :recordId, CAST(:details AS JSON))`,
    { userId, action, tableName, recordId, details: JSON.stringify(details || {}) }
  );
}

module.exports = { record };
