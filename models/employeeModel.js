// models/employeeModel.js
const Joi = require('joi');

const employeeSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().max(100).required(),
  phoneNumber: Joi.string().max(20).allow(null, ''),
  hireDate: Joi.date().iso().default(new Date()),
  jobTitle: Joi.string().max(100).allow(null, ''),
  salary: Joi.number().positive().precision(2).allow(null),
  departmentId: Joi.number().integer().positive().allow(null)
});

const validateEmployee = (data) => {
  return employeeSchema.validate(data);
};

const validateEmployeeUpdate = (data) => {
  // For updates, all fields are optional, but at least one must be present
  return employeeSchema.min(1).validate(data);
};

module.exports = {
  validateEmployee,
  validateEmployeeUpdate
};