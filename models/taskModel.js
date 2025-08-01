// models/taskModel.js
const Joi = require('joi');

const taskSchema = Joi.object({
  title: Joi.string().min(3).max(255).required(),
  description: Joi.string().max(1000).allow(null, ''),
  status: Joi.string().valid('Pending', 'InProgress', 'Completed', 'Cancelled').default('Pending'),
  dueDate: Joi.date().iso().allow(null),
  assignedToEmployeeId: Joi.number().integer().positive().allow(null) // Can be null if not assigned yet
});

const validateTask = (data) => {
  return taskSchema.validate(data);
};

const validateTaskUpdate = (data) => {
  // For updates, all fields are optional, but at least one must be present
  return taskSchema.min(1).validate(data);
};

module.exports = {
  validateTask,
  validateTaskUpdate
};