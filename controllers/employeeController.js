// controllers/employeeController.js
const employeeService = require('../services/employeeService');
const logger = require('../utils/logger');
const { validateEmployee, validateEmployeeUpdate } = require('../models/employeeModel');

const createEmployee = async (req, res, next) => {
  try {
    const { error } = validateEmployee(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const newEmployee = await employeeService.createEmployee(req.body);
    res.status(201).json({ message: 'Employee created successfully', employee: newEmployee });
  } catch (error) {
    next(error);
  }
};

const getEmployeeById = async (req, res, next) => {
  try {
    const employeeId = parseInt(req.params.id);
    if (isNaN(employeeId)) {
      return res.status(400).json({ message: 'Invalid Employee ID' });
    }
    const employee = await employeeService.getEmployeeById(employeeId);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json(employee);
  } catch (error) {
    next(error);
  }
};

const getAllEmployees = async (req, res, next) => {
  try {
    const employees = await employeeService.getAllEmployees();
    res.json(employees);
  } catch (error) {
    next(error);
  }
};

const updateEmployee = async (req, res, next) => {
  try {
    const employeeId = parseInt(req.params.id);
    if (isNaN(employeeId)) {
      return res.status(400).json({ message: 'Invalid Employee ID' });
    }
    const { error } = validateEmployeeUpdate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Request body cannot be empty for update.' });
    }

    const success = await employeeService.updateEmployee(employeeId, req.body);
    if (!success) {
      return res.status(404).json({ message: 'Employee not found or no changes applied' });
    }
    res.json({ message: 'Employee updated successfully' });
  } catch (error) {
    next(error);
  }
};

const deleteEmployee = async (req, res, next) => {
  try {
    const employeeId = parseInt(req.params.id);
    if (isNaN(employeeId)) {
      return res.status(400).json({ message: 'Invalid Employee ID' });
    }
    const success = await employeeService.deleteEmployee(employeeId);
    if (!success) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEmployee,
  getEmployeeById,
  getAllEmployees,
  updateEmployee,
  deleteEmployee
};