const mysql = require('mysql2/promise');
const env = require('./env');
const logger = require('../utils/logger');

const pool = mysql.createPool({
  ...env.db,
  waitForConnections: true,
  namedPlaceholders: true,
  dateStrings: false
});

async function query(sql, params = {}) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function transaction(work) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function assertDbConnection() {
  await query('SELECT 1 AS ok');
  logger.info('MySQL connection established');
}

module.exports = { pool, query, transaction, assertDbConnection };
