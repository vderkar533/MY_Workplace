const auditRepository = require('../repositories/auditRepository');

async function record(userId, action, tableName, recordId, details = {}) {
  await auditRepository.record({ userId, action, tableName, recordId, details });
}

module.exports = { record };
