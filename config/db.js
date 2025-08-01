const sql = require('mssql');
const config = require('config');
const logger = require('../utils/logger');

const dbConfig = config.get('db');

const pool = new sql.ConnectionPool(dbConfig);
const poolConnect = pool.connect();

pool.on('error', err => {
  logger.error('MS SQL Pool Error:', err);
});

module.exports = {
  sql,
  pool,
  poolConnect // Export the promise to ensure connection before queries
};