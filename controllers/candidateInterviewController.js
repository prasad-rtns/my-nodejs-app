// controllers/candidateInterviewController.js
const candidateInterviewService = require('../services/candidateInterviewService');
const logger = require('../utils/logger');
const { validateCandidateInterview, validateCandidateInterviewUpdate } = require('../models/candidateInterviewModel');

const createInterview = async (req, res, next) => {
  try {
    const { error } = validateCandidateInterview(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const newInterview = await candidateInterviewService.createInterview(req.body);
    res.status(201).json({ message: 'Interview created successfully', interview: newInterview });
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

const getAllInterviews = async (req, res, next) => {
  try {
    const interviews = await candidateInterviewService.getAllInterviews();
    res.json(interviews);
  } catch (error) {
    next(error);
  }
};

const getInterviewById = async (req, res, next) => {
  try {
    const interview = await candidateInterviewService.getInterviewById(req.params.id);
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }
    res.json(interview);
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

const updateInterview = async (req, res, next) => {
  try {
    const { error } = validateCandidateInterviewUpdate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Request body cannot be empty for update.' });
    }

    const updatedInterview = await candidateInterviewService.updateInterview(req.params.id, req.body);
    if (!updatedInterview) {
      return res.status(404).json({ message: 'Interview not found or no changes applied' });
    }
    res.json({ message: 'Interview updated successfully', interview: updatedInterview });
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

const deleteInterview = async (req, res, next) => {
  try {
    const success = await candidateInterviewService.deleteInterview(req.params.id);
    if (!success) {
      return res.status(404).json({ message: 'Interview not found' });
    }
    res.json({ message: 'Interview deleted successfully' });
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
};

module.exports = {
  createInterview,
  getAllInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview
};