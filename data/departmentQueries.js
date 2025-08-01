// data/departmentQueries.js
const { getSqlRequest, sql } = require('./dbConnections');
const logger = require('../utils/logger');

const DB_NAME = 'mainDb'; // Specify the database for Department operations

const createDepartment = async (departmentData) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    const result = await request
      .input('DepartmentName', sql.NVarChar(100), departmentData.departmentName)
      .input('Location', sql.NVarChar(100), departmentData.location)
      .query(`
        INSERT INTO Departments (DepartmentName, Location)
        VALUES (@DepartmentName, @Location);
        SELECT SCOPE_IDENTITY() AS DepartmentId;
      `);
    return result.recordset[0].DepartmentId;
  } catch (err) {
    logger.error(`Error in createDepartment (direct query) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const getDepartmentById = async (departmentId) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    const result = await request
      .input('DepartmentId', sql.Int, departmentId)
      .query(`SELECT DepartmentId, DepartmentName, Location FROM Departments WHERE DepartmentId = @DepartmentId`);
    return result.recordset[0];
  } catch (err) {
    logger.error(`Error in getDepartmentById (direct query) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const getAllDepartments = async () => {
  try {
    const request = await getSqlRequest(DB_NAME);
    const result = await request.query(`SELECT DepartmentId, DepartmentName, Location FROM Departments`);
    return result.recordset;
  } catch (err) {
    logger.error(`Error in getAllDepartments (direct query) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const updateDepartment = async (departmentId, departmentData) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    const result = await request
      .input('DepartmentId', sql.Int, departmentId)
      .input('DepartmentName', sql.NVarChar(100), departmentData.departmentName)
      .input('Location', sql.NVarChar(100), departmentData.location)
      .query(`
        UPDATE Departments
        SET
          DepartmentName = ISNULL(@DepartmentName, DepartmentName),
          Location = ISNULL(@Location, Location)
        WHERE DepartmentId = @DepartmentId;
        SELECT @@ROWCOUNT AS RowsAffected;
      `);
    return result.recordset[0].RowsAffected > 0;
  } catch (err) {
    logger.error(`Error in updateDepartment (direct query) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const deleteDepartment = async (departmentId) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    const result = await request
      .input('DepartmentId', sql.Int, departmentId)
      .query(`DELETE FROM Departments WHERE DepartmentId = @DepartmentId; SELECT @@ROWCOUNT AS RowsAffected;`);
    return result.recordset[0].RowsAffected > 0;
  } catch (err) {
    logger.error(`Error in deleteDepartment (direct query) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

module.exports = {
  createDepartment,
  getDepartmentById,
  getAllDepartments,
  updateDepartment,
  deleteDepartment
};