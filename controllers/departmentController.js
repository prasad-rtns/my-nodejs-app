// controllers/departmentController.js
const departmentService = require('../services/departmentService');
const logger = require('../utils/logger');
const { validateDepartment, validateDepartmentUpdate } = require('../models/departmentModel');

const createDepartment = async (req, res, next) => {
  try {
    const { error } = validateDepartment(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const newDepartment = await departmentService.createDepartment(req.body);
    res.status(201).json({ message: 'Department created successfully', department: newDepartment });
  } catch (error) {
    // Check for unique constraint violation (e.g., duplicate department name)
    if (error.code === 'EREQUEST' && error.originalError && error.originalError.info && error.originalError.info.number === 2627) {
        return res.status(409).json({ message: 'Department with this name already exists.' });
    }
    next(error);
  }
};

const getDepartmentById = async (req, res, next) => {
  try {
    const departmentId = parseInt(req.params.id);
    if (isNaN(departmentId)) {
      return res.status(400).json({ message: 'Invalid Department ID' });
    }
    const department = await departmentService.getDepartmentById(departmentId);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }
    res.json(department);
  } catch (error) {
    next(error);
  }
};

const getAllDepartments = async (req, res, next) => {
  try {
    const departments = await departmentService.getAllDepartments();
    res.json(departments);
  } catch (error) {
    next(error);
  }
};

const updateDepartment = async (req, res, next) => {
  try {
    const departmentId = parseInt(req.params.id);
    if (isNaN(departmentId)) {
      return res.status(400).json({ message: 'Invalid Department ID' });
    }
    const { error } = validateDepartmentUpdate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Request body cannot be empty for update.' });
    }

    const success = await departmentService.updateDepartment(departmentId, req.body);
    if (!success) {
      return res.status(404).json({ message: 'Department not found or no changes applied' });
    }
    res.json({ message: 'Department updated successfully' });
  } catch (error) {
    // Check for unique constraint violation (e.g., duplicate department name)
    if (error.code === 'EREQUEST' && error.originalError && error.originalError.info && error.originalError.info.number === 2627) {
        return res.status(409).json({ message: 'Department with this name already exists.' });
    }
    next(error);
  }
};

const deleteDepartment = async (req, res, next) => {
  try {
    const departmentId = parseInt(req.params.id);
    if (isNaN(departmentId)) {
      return res.status(400).json({ message: 'Invalid Department ID' });
    }
    const success = await departmentService.deleteDepartment(departmentId);
    if (!success) {
      return res.status(404).json({ message: 'Department not found' });
    }
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    // Check for foreign key constraint violation (e.g., department has employees)
    if (error.code === 'EREQUEST' && error.originalError && error.originalError.info && error.originalError.info.number === 547) {
        return res.status(409).json({ message: 'Cannot delete department: It has associated employees.' });
    }
    next(error);
  }
};

module.exports = {
  createDepartment,
  getDepartmentById,
  getAllDepartments,
  updateDepartment,
  deleteDepartment
};