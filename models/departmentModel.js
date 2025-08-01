// models/departmentModel.js
const Joi = require('joi');

const departmentSchema = Joi.object({
  departmentName: Joi.string().min(2).max(100).required(),
  location: Joi.string().max(100).allow(null, '')
});

const validateDepartment = (data) => {
  return departmentSchema.validate(data);
};

const validateDepartmentUpdate = (data) => {
  return departmentSchema.min(1).validate(data);
};

module.exports = {
  validateDepartment,
  validateDepartmentUpdate
};