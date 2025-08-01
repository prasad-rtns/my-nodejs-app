// models/blogPostModel.js
const Joi = require('joi');

const createBlogPostSchema = Joi.object({
  title: Joi.string().min(3).max(255).required(),
  content: Joi.string().max(65535).allow(null, ''), // MAX for NVARCHAR(MAX)
  authorName: Joi.string().min(2).max(100).required(),
  // FilePath is handled by multer, not directly in this schema
  // Status defaults to 'Draft' in service/DB
});

const updateBlogPostSchema = Joi.object({
  title: Joi.string().min(3).max(255),
  content: Joi.string().max(65535).allow(null, ''),
  authorName: Joi.string().min(2).max(100),
  status: Joi.string().valid('Draft', 'Published', 'Rejected'),
  filePath: Joi.string().max(255).allow(null, ''), // Allow updating file path (e.g., if re-uploaded)
  dueDate: Joi.date().iso().allow(null), // If you add a due date to tasks
  assignedToEmployeeId: Joi.number().integer().positive().allow(null) // If you assign tasks to employees
}).min(1); // At least one field must be present for update

module.exports = {
  createBlogPostSchema,
  updateBlogPostSchema,
};