// models/candidateInterviewModel.js
const Joi = require('joi');

const candidateInterviewSchema = Joi.object({
  candidateName: Joi.string().min(2).max(100).required(),
  interviewerName: Joi.string().min(2).max(100).required(),
  interviewDate: Joi.date().iso().required(),
  status: Joi.string().valid('Scheduled', 'Completed', 'Canceled', 'No Show').default('Scheduled'),
  notes: Joi.string().max(1000).allow(null, ''),
  score: Joi.number().min(0).max(10).default(0),
  feedback: Joi.string().max(1000).allow(null, '')
});

const validateCandidateInterview = (data) => {
  return candidateInterviewSchema.validate(data);
};

const validateCandidateInterviewUpdate = (data) => {
  return candidateInterviewSchema.min(1).validate(data); // At least one field for update
};

module.exports = {
  validateCandidateInterview,
  validateCandidateInterviewUpdate
};