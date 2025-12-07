// data/dbConnections.js
const sql = require('mssql');
const config = require('config');
const { createLogger } = require('../utils/logger'); // <-- IMPORT createLogger

const dbConfigs = config.get('databases');
const connectionPools = {};
const connectionPromises = {};

const dbLogger = createLogger('database', 'db.log', 'info'); // <-- CREATE A CUSTOM DB LOGGER

dbLogger.info(`APP SQL CONFIG:'${dbConfigs}'`);
/**
 * Initializes and connects to all defined databases.
 * @returns {Promise<void>} A promise that resolves when all connections are established.
 */
const initializeDatabaseConnections = async () => {
  dbLogger.info('Initializing database connections...'); // <-- USE DB LOGGER
  const connectionKeys = Object.keys(dbConfigs);
  const connectionTasks = connectionKeys.map(async (dbName) => {
    const dbConfig = dbConfigs[dbName];
    dbLogger.info(`APP SQL dbName:\n${JSON.stringify(dbConfig, null, 2)}`);
    if (!dbConfig) {
      dbLogger.error(`Configuration for database '${dbName}' not found.`); // <-- USE DB LOGGER
      return;
    }

    const pool = new sql.ConnectionPool(dbConfig);
    connectionPools[dbName] = pool;

    pool.on('error', err => {
      dbLogger.error(`MS SQL Pool Error for '${dbName}':`, err); // <-- USE DB LOGGER
    });

    connectionPromises[dbName] = pool.connect();

    try {
      await connectionPromises[dbName];
      dbLogger.info(`MS SQL Database '${dbName}' connected successfully.`); // <-- USE DB LOGGER
    } catch (err) {
      dbLogger.error(`Failed to connect to MS SQL Database '${dbName}':`, err); // <-- USE DB LOGGER
      throw err;
    }
  });

  await Promise.all(connectionTasks);
};

/**
 * Retrieves a connected SQL Server request object for a specific database.
 * @param {string} dbName - The name of the database (e.g., 'mainDb', 'analyticsDb').
 * @returns {Promise<sql.Request>} A promise that resolves to an MS SQL request object.
 * @throws {Error} If the database connection is not established or the dbName is invalid.
 */
const getSqlRequest = async (dbName) => {
  const pool = connectionPools[dbName];
  const poolPromise = connectionPromises[dbName];

  if (!pool || !poolPromise) {
    dbLogger.error(`Attempted to get request for uninitialized database '${dbName}'.`); // <-- USE DB LOGGER
    throw new Error(`Database connection for '${dbName}' is not initialized.`);
  }

  await poolPromise;
  dbLogger.debug(`Acquiring request from pool for '${dbName}'.`); // <-- USE DB LOGGER
  return pool.request();
};

/**
 * Closes all active database connections.
 * @returns {Promise<void>}
 */
const closeAllConnections = async () => {
  const closeTasks = Object.keys(connectionPools).map(async (dbName) => {
    const pool = connectionPools[dbName];
    if (pool.connected) {
      try {
        await pool.close();
        dbLogger.info(`MS SQL Database '${dbName}' connection closed.`); // <-- USE DB LOGGER
      } catch (err) {
        dbLogger.error(`Error closing MS SQL Database '${dbName}' connection:`, err); // <-- USE DB LOGGER
      }
    }
  });
  await Promise.all(closeTasks);
};

module.exports = {
  initializeDatabaseConnections,
  getSqlRequest,
  closeAllConnections,
  sql
};