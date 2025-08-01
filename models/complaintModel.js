// models/complaintModel.js
const Joi = require('joi');

const complaintSchema = Joi.object({
  title: Joi.string().min(5).max(255).required(),
  description: Joi.string().max(65535).allow(null, ''),
  status: Joi.string().valid('Open', 'InProgress', 'Resolved', 'Closed').default('Open'),
  reportedBy: Joi.string().min(2).max(100).required(),
  contactEmail: Joi.string().email().max(100).required(),
});

const validateComplaint = (data) => {
  return complaintSchema.validate(data);
};

const validateComplaintUpdate = (data) => {
  return complaintSchema.min(1).validate(data); // At least one field for update
};

module.exports = {
  validateComplaint,
  validateComplaintUpdate
};