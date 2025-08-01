// data/candidateInterviewQueries.js
const { CandidateInterview } = require('./mongoConnection'); // Import the Mongoose model
const logger = require('../utils/logger');
const { Types } = require('mongoose');

const createInterview = async (interviewData) => {
  try {
    const newInterview = new CandidateInterview(interviewData);
    const savedInterview = await newInterview.save();
    logger.info(`New interview created for candidate: ${savedInterview.candidateName}`);
    return savedInterview.toObject();
  } catch (err) {
    logger.error('Error creating interview in MongoDB:', err.message);
    throw err;
  }
};

const getAllInterviews = async () => {
  try {
    const interviews = await CandidateInterview.find().sort({ interviewDate: -1 }).lean(); // Use .lean() for plain JS objects
    return interviews;
  } catch (err) {
    logger.error('Error getting all interviews from MongoDB:', err.message);
    throw err;
  }
};

const getInterviewById = async (interviewId) => {
  try {
    // Validate if the ID is a valid MongoDB ObjectId
    if (!Types.ObjectId.isValid(interviewId)) {
      const error = new Error('Invalid interview ID format.');
      error.status = 400;
      throw error;
    }
    const interview = await CandidateInterview.findById(interviewId).lean();
    return interview;
  } catch (err) {
    logger.error(`Error getting interview by ID ${interviewId} from MongoDB:`, err.message);
    throw err;
  }
};

const updateInterview = async (interviewId, interviewData) => {
  try {
    if (!Types.ObjectId.isValid(interviewId)) {
      const error = new Error('Invalid interview ID format.');
      error.status = 400;
      throw error;
    }
    const updatedInterview = await CandidateInterview.findByIdAndUpdate(
      interviewId,
      { $set: interviewData },
      { new: true, runValidators: true }
    ).lean();
    logger.info(`Interview ${interviewId} updated successfully.`);
    return updatedInterview;
  } catch (err) {
    logger.error(`Error updating interview ${interviewId} in MongoDB:`, err.message);
    throw err;
  }
};

const deleteInterview = async (interviewId) => {
  try {
    if (!Types.ObjectId.isValid(interviewId)) {
      const error = new Error('Invalid interview ID format.');
      error.status = 400;
      throw error;
    }
    const deletedInterview = await CandidateInterview.findByIdAndDelete(interviewId).lean();
    if (deletedInterview) {
      logger.info(`Interview ${interviewId} deleted successfully.`);
      return true;
    }
    return false; // Interview not found
  } catch (err) {
    logger.error(`Error deleting interview ${interviewId} from MongoDB:`, err.message);
    throw err;
  }
};

module.exports = {
  createInterview,
  getAllInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview
};