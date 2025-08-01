const Joi = require('joi');

const userRegistrationSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin').default('user')
});

const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const validateUserRegistration = (data) => {
  return userRegistrationSchema.validate(data);
};

const validateUserLogin = (data) => {
  return userLoginSchema.validate(data);
};

module.exports = {
  validateUserRegistration,
  validateUserLogin
};