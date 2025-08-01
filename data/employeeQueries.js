// data/employeeQueries.js
const { getSqlRequest, sql } = require('./dbConnections');
const logger = require('../utils/logger');

const DB_NAME = 'mainDb'; // Specify the database for Employee operations

const createEmployee = async (employeeData) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    request.input('FirstName', sql.NVarChar(50), employeeData.firstName);
    request.input('LastName', sql.NVarChar(50), employeeData.lastName);
    request.input('Email', sql.NVarChar(100), employeeData.email);
    request.input('PhoneNumber', sql.NVarChar(20), employeeData.phoneNumber);
    request.input('HireDate', sql.Date, employeeData.hireDate);
    request.input('JobTitle', sql.NVarChar(100), employeeData.jobTitle);
    request.input('Salary', sql.Decimal(10, 2), employeeData.salary);
    request.input('DepartmentId', sql.Int, employeeData.departmentId);

    const result = await request.execute('SP_CreateEmployee');
    return result.recordset[0].EmployeeId;
  } catch (err) {
    logger.error(`Error in createEmployee (SP_CreateEmployee) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const getEmployeeById = async (employeeId) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    request.input('EmployeeId', sql.Int, employeeId);
    const result = await request.execute('SP_GetEmployeeById');
    return result.recordset[0];
  } catch (err) {
    logger.error(`Error in getEmployeeById (SP_GetEmployeeById) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const getAllEmployees = async () => {
  try {
    const request = await getSqlRequest(DB_NAME);
    const result = await request.execute('SP_GetAllEmployees');
    return result.recordset;
  } catch (err) {
    logger.error(`Error in getAllEmployees (SP_GetAllEmployees) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const updateEmployee = async (employeeId, employeeData) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    request.input('EmployeeId', sql.Int, employeeId);
    request.input('FirstName', sql.NVarChar(50), employeeData.firstName);
    request.input('LastName', sql.NVarChar(50), employeeData.lastName);
    request.input('Email', sql.NVarChar(100), employeeData.email);
    request.input('PhoneNumber', sql.NVarChar(20), employeeData.phoneNumber);
    request.input('HireDate', sql.Date, employeeData.hireDate);
    request.input('JobTitle', sql.NVarChar(100), employeeData.jobTitle);
    request.input('Salary', sql.Decimal(10, 2), employeeData.salary);
    request.input('DepartmentId', sql.Int, employeeData.departmentId);

    const result = await request.execute('SP_UpdateEmployee');
    return result.recordset[0].RowsAffected > 0;
  } catch (err) {
    logger.error(`Error in updateEmployee (SP_UpdateEmployee) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const deleteEmployee = async (employeeId) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    request.input('EmployeeId', sql.Int, employeeId);
    const result = await request.execute('SP_DeleteEmployee');
    return result.recordset[0].RowsAffected > 0;
  } catch (err) {
    logger.error(`Error in deleteEmployee (SP_DeleteEmployee) on '${DB_NAME}':`, err.message);
    throw err;
  }
};

module.exports = {
  createEmployee,
  getEmployeeById,
  getAllEmployees,
  updateEmployee,
  deleteEmployee
};