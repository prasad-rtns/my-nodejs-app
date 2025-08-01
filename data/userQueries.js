const { getSqlRequest, sql } = require('./dbConnections'); // Updated import
const logger = require('../utils/logger');

const getUserById = async (userId, dbName = 'mainDb') => { // Default to 'mainDb'
  try {
    const request = await getSqlRequest(dbName); // Get request for specified DB
    request.input('UserId', sql.Int, userId);
    const result = await request.execute('GetUserById');
    return result.recordset[0];
  } catch (err) {
    logger.error(`Error calling GetUserById stored procedure on '${dbName}':`, err.message);
    throw err;
  }
};

const createUser = async (username, email, passwordHash, role, dbName = 'mainDb') => {
  try {
    const request = await getSqlRequest(dbName);
    request.input('Username', sql.NVarChar(50), username);
    request.input('Email', sql.NVarChar(100), email);
    request.input('PasswordHash', sql.NVarChar(255), passwordHash);
    request.input('Role', sql.NVarChar(50), role);
    const result = await request.execute('CreateUser');
    return result.recordset[0].UserId;
  } catch (err) {
    logger.error(`Error calling CreateUser stored procedure on '${dbName}':`, err.message);
    throw err;
  }
};

// Example for an analytics query
const getDailyActiveUsers = async (date, dbName = 'analyticsDb') => {
  try {
    const request = await getSqlRequest(dbName);
    request.input('ReportDate', sql.Date, date);
    // Assuming a stored procedure named 'GetDailyActiveUsers' in AnalyticsDB
    const result = await request.execute('GetDailyActiveUsers');
    return result.recordset;
  } catch (err) {
    logger.error(`Error calling GetDailyActiveUsers stored procedure on '${dbName}':`, err.message);
    throw err;
  }
};


module.exports = {
  getUserById,
  createUser,
  getDailyActiveUsers
};