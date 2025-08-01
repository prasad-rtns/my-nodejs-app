// services/employeeService.js
const employeeQueries = require('../data/employeeQueries');
const cache = require('../utils/cache');
const logger = require('../utils/logger');

const CACHE_TTL = 3600; // 1 hour

const createEmployee = async (employeeData) => {
  const newEmployeeId = await employeeQueries.createEmployee(employeeData);
  // Invalidate all employees cache if it exists
  await cache.deleteCache('allEmployees');
  return { id: newEmployeeId, ...employeeData };
};

const getEmployeeById = async (employeeId) => {
  const cacheKey = `employee:${employeeId}`;
  let employee = await cache.getCache(cacheKey);

  if (employee) {
    logger.info(`Employee ${employeeId} found in cache.`);
    return employee;
  }

  employee = await employeeQueries.getEmployeeById(employeeId);
  if (employee) {
    await cache.setCache(cacheKey, employee, CACHE_TTL);
  }
  return employee;
};

const getAllEmployees = async () => {
  const cacheKey = 'allEmployees';
  let employees = await cache.getCache(cacheKey);

  if (employees) {
    logger.info('All employees found in cache.');
    return employees;
  }

  employees = await employeeQueries.getAllEmployees();
  if (employees && employees.length > 0) {
    await cache.setCache(cacheKey, employees, CACHE_TTL);
  }
  return employees;
};

const updateEmployee = async (employeeId, employeeData) => {
  const success = await employeeQueries.updateEmployee(employeeId, employeeData);
  if (success) {
    // Invalidate specific employee cache and all employees cache
    await cache.deleteCache(`employee:${employeeId}`);
    await cache.deleteCache('allEmployees');
  }
  return success;
};

const deleteEmployee = async (employeeId) => {
  const success = await employeeQueries.deleteEmployee(employeeId);
  if (success) {
    // Invalidate specific employee cache and all employees cache
    await cache.deleteCache(`employee:${employeeId}`);
    await cache.deleteCache('allEmployees');
  }
  return success;
};

module.exports = {
  createEmployee,
  getEmployeeById,
  getAllEmployees,
  updateEmployee,
  deleteEmployee
};