const { getSqlRequest, sql } = require('./dbConnections'); // Updated import
const logger = require('../utils/logger');
const c = require('config');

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

// --- THIS IS THE NEW FUNCTION TO FIX THE ERROR ---
// Fetches a single user by their email address
const getUserByEmail = async (email, dbName = 'mainDb') => {
  try {
    const request = await getSqlRequest(dbName); // Get request for specified DB
    request.input('Email', sql.NVarChar(100), email);
    const result = await request.execute('GetUserByEmail');
    // Logging the recordset to show the actual data structure
    logger.info(`Email POST: ${email}`);
    logger.info(`SQL Result recordset: ${JSON.stringify(result.recordset)}`);
    logger.info(`SQL Result length: ${result.recordset.length}`);

    // Check if any records were returned
    if (result.recordset.length === 0) {
      logger.warn(`No user found with email: ${email}`);
      return null; // No user found
    }

    // Now, let's correctly access the user object and its properties for logging
    const user = result.recordset[0];
    logger.info(`SQL Result - User ID: ${user.UserId}`);
    logger.info(`SQL Result - Email: ${user.Email}`);
    logger.info(`SQL Result - PasswordHash: ${user.PasswordHash}`);
    logger.info(`SQL Result - Role: ${user.Role}`);

    // Return the single user object for the service layer
    return user;
  } catch (err) {
    logger.error('Error fetching user by email:', err.message, err.stack);
    throw err;
  }
};

module.exports = {
  getUserById,
  createUser,
  getUserByEmail,
  getDailyActiveUsers
};