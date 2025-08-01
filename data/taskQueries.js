// data/taskQueries.js
const { Task, Employee } = require('./sequelize'); // Import Sequelize models
const logger = require('../utils/logger');

const createTask = async (taskData) => {
  try {
    const task = await Task.create(taskData);
    return task.toJSON(); // Return plain JSON object
  } catch (err) {
    logger.error('Error creating task with Sequelize:', err.message);
    throw err;
  }
};

const getTaskById = async (taskId) => {
  try {
    const task = await Task.findByPk(taskId, {
      include: [{
        model: Employee,
        as: 'assignee', // Use the alias defined in association
        attributes: ['EmployeeId', 'FirstName', 'LastName', 'Email'] // Select specific employee attributes
      }]
    });
    return task ? task.toJSON() : null;
  } catch (err) {
    logger.error('Error getting task by ID with Sequelize:', err.message);
    throw err;
  }
};

const getAllTasks = async () => {
  try {
    const tasks = await Task.findAll({
      include: [{
        model: Employee,
        as: 'assignee',
        attributes: ['EmployeeId', 'FirstName', 'LastName', 'Email']
      }]
    });
    return tasks.map(task => task.toJSON());
  } catch (err) {
    logger.error('Error getting all tasks with Sequelize:', err.message);
    throw err;
  }
};

const updateTask = async (taskId, taskData) => {
  try {
    const [rowsAffected] = await Task.update(taskData, {
      where: { TaskId: taskId }
    });
    return rowsAffected > 0;
  } catch (err) {
    logger.error('Error updating task with Sequelize:', err.message);
    throw err;
  }
};

const deleteTask = async (taskId) => {
  try {
    const rowsDeleted = await Task.destroy({
      where: { TaskId: taskId }
    });
    return rowsDeleted > 0;
  } catch (err) {
    logger.error('Error deleting task with Sequelize:', err.message);
    throw err;
  }
};

module.exports = {
  createTask,
  getTaskById,
  getAllTasks,
  updateTask,
  deleteTask
};