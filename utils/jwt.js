const jwt = require('jsonwebtoken');
const config = require('config');
const logger = require('./logger');

const jwtSecret = config.get('jwt.secret');
const expiresIn = config.get('jwt.expiresIn');

const generateToken = (payload) => {
  try {
    return jwt.sign(payload, jwtSecret, { expiresIn });
  } catch (error) {
    logger.error('Error generating JWT:', error);
    throw new Error('Failed to generate token');
  }
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, jwtSecret);
  } catch (error) {
    logger.error('Error verifying JWT:', error);
    throw new Error('Invalid or expired token');
  }
};

module.exports = {
  generateToken,
  verifyToken
};