// services/taskService.js
const taskQueries = require('../data/taskQueries');
const cache = require('../utils/cache');
const logger = require('../utils/logger');

const CACHE_TTL = 3600; // 1 hour

const createTask = async (taskData) => {
  const newTask = await taskQueries.createTask(taskData);
  await cache.deleteCache('allTasks'); // Invalidate all tasks cache
  return newTask;
};

const getTaskById = async (taskId) => {
  const cacheKey = `task:${taskId}`;
  let task = await cache.getCache(cacheKey);

  if (task) {
    logger.info(`Task ${taskId} found in cache.`);
    return task;
  }

  task = await taskQueries.getTaskById(taskId);
  if (task) {
    await cache.setCache(cacheKey, task, CACHE_TTL);
  }
  return task;
};

const getAllTasks = async () => {
  const cacheKey = 'allTasks';
  let tasks = await cache.getCache(cacheKey);

  if (tasks) {
    logger.info('All tasks found in cache.');
    return tasks;
  }

  tasks = await taskQueries.getAllTasks();
  if (tasks && tasks.length > 0) {
    await cache.setCache(cacheKey, tasks, CACHE_TTL);
  }
  return tasks;
};

const updateTask = async (taskId, taskData) => {
  const success = await taskQueries.updateTask(taskId, taskData);
  if (success) {
    await cache.deleteCache(`task:${taskId}`);
    await cache.deleteCache('allTasks');
  }
  return success;
};

const deleteTask = async (taskId) => {
  const success = await taskQueries.deleteTask(taskId);
  if (success) {
    await cache.deleteCache(`task:${taskId}`);
    await cache.deleteCache('allTasks');
  }
  return success;
};

module.exports = {
  createTask,
  getTaskById,
  getAllTasks,
  updateTask,
  deleteTask
};