// controllers/taskController.js
const taskService = require('../services/taskService');
const logger = require('../utils/logger');
const { validateTask, validateTaskUpdate } = require('../models/taskModel');

const createTask = async (req, res, next) => {
  try {
    const { error } = validateTask(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const newTask = await taskService.createTask(req.body);
    res.status(201).json({ message: 'Task created successfully', task: newTask });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const taskId = parseInt(req.params.id);
    if (isNaN(taskId)) {
      return res.status(400).json({ message: 'Invalid Task ID' });
    }
    const task = await taskService.getTaskById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    next(error);
  }
};

const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await taskService.getAllTasks();
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const taskId = parseInt(req.params.id);
    if (isNaN(taskId)) {
      return res.status(400).json({ message: 'Invalid Task ID' });
    }
    const { error } = validateTaskUpdate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Request body cannot be empty for update.' });
    }

    const success = await taskService.updateTask(taskId, req.body);
    if (!success) {
      return res.status(404).json({ message: 'Task not found or no changes applied' });
    }
    res.json({ message: 'Task updated successfully' });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const taskId = parseInt(req.params.id);
    if (isNaN(taskId)) {
      return res.status(400).json({ message: 'Invalid Task ID' });
    }
    const success = await taskService.deleteTask(taskId);
    if (!success) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTaskById,
  getAllTasks,
  updateTask,
  deleteTask
};