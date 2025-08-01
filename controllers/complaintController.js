// controllers/complaintController.js
const complaintService = require('../services/complaintService');
const logger = require('../utils/logger');
const { validateComplaint, validateComplaintUpdate } = require('../models/complaintModel');

const createComplaint = async (req, res, next) => {
  try {
    const { error } = validateComplaint(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const newComplaint = await complaintService.createComplaint(req.body);
    res.status(201).json({ message: 'Complaint created successfully', complaint: newComplaint });
  } catch (error) {
    next(error);
  }
};

const getComplaintById = async (req, res, next) => {
  try {
    const complaintId = parseInt(req.params.id);
    if (isNaN(complaintId)) {
      return res.status(400).json({ message: 'Invalid Complaint ID' });
    }
    const complaint = await complaintService.getComplaintById(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.json(complaint);
  } catch (error) {
    next(error);
  }
};

const getAllComplaints = async (req, res, next) => {
  try {
    const complaints = await complaintService.getAllComplaints();
    res.json(complaints);
  } catch (error) {
    next(error);
  }
};

const updateComplaint = async (req, res, next) => {
  try {
    const complaintId = parseInt(req.params.id);
    if (isNaN(complaintId)) {
      return res.status(400).json({ message: 'Invalid Complaint ID' });
    }
    const { error } = validateComplaintUpdate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Request body cannot be empty for update.' });
    }

    const success = await complaintService.updateComplaint(complaintId, req.body);
    if (!success) {
      return res.status(404).json({ message: 'Complaint not found or no changes applied' });
    }
    res.json({ message: 'Complaint updated successfully' });
  } catch (error) {
    next(error);
  }
};

const deleteComplaint = async (req, res, next) => {
  try {
    const complaintId = parseInt(req.params.id);
    if (isNaN(complaintId)) {
      return res.status(400).json({ message: 'Invalid Complaint ID' });
    }
    const success = await complaintService.deleteComplaint(complaintId);
    if (!success) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.json({ message: 'Complaint deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  getComplaintById,
  getAllComplaints,
  updateComplaint,
  deleteComplaint
};