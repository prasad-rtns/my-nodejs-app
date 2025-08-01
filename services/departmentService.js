// services/departmentService.js
const departmentQueries = require('../data/departmentQueries');
const cache = require('../utils/cache');
const logger = require('../utils/logger');

const CACHE_TTL = 3600; // 1 hour

const createDepartment = async (departmentData) => {
  const newDepartmentId = await departmentQueries.createDepartment(departmentData);
  // Invalidate all departments cache
  await cache.deleteCache('allDepartments');
  return { id: newDepartmentId, ...departmentData };
};

const getDepartmentById = async (departmentId) => {
  const cacheKey = `department:${departmentId}`;
  let department = await cache.getCache(cacheKey);

  if (department) {
    logger.info(`Department ${departmentId} found in cache.`);
    return department;
  }

  department = await departmentQueries.getDepartmentById(departmentId);
  if (department) {
    await cache.setCache(cacheKey, department, CACHE_TTL);
  }
  return department;
};

const getAllDepartments = async () => {
  const cacheKey = 'allDepartments';
  let departments = await cache.getCache(cacheKey);

  if (departments) {
    logger.info('All departments found in cache.');
    return departments;
  }

  departments = await departmentQueries.getAllDepartments();
  if (departments && departments.length > 0) {
    await cache.setCache(cacheKey, departments, CACHE_TTL);
  }
  return departments;
};

const updateDepartment = async (departmentId, departmentData) => {
  const success = await departmentQueries.updateDepartment(departmentId, departmentData);
  if (success) {
    // Invalidate specific department cache and all departments cache
    await cache.deleteCache(`department:${departmentId}`);
    await cache.deleteCache('allDepartments');
  }
  return success;
};

const deleteDepartment = async (departmentId) => {
  const success = await departmentQueries.deleteDepartment(departmentId);
  if (success) {
    // Invalidate specific department cache and all departments cache
    await cache.deleteCache(`department:${departmentId}`);
    await cache.deleteCache('allDepartments');
  }
  return success;
};

module.exports = {
  createDepartment,
  getDepartmentById,
  getAllDepartments,
  updateDepartment,
  deleteDepartment
};