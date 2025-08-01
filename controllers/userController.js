// controllers/userController.js
const userService = require('../services/userService');
const { validateRegister, validateLogin } = require('../models/userModel');
const logger = require('../utils/logger');

const registerUser = async (req, res, next) => {
  try {
    const { error } = validateRegister(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const newUser = await userService.createUser(req.body);
    res.status(201).json({ message: 'User registered successfully', user: newUser });
  } catch (error) {
    logger.error('Error registering user:', error.message);
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { error } = validateLogin(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    const { email, password } = req.body;
    const result = await userService.loginUser(email, password);
    if (!result) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    res.json({ message: 'Login successful', user: result.user, token: result.token });
  } catch (error) {
    logger.error('Error during user login:', error.message);
    next(error);
  }
};

const logout = async (req, res, next) => { // <-- NEW: Logout controller
  try {
    // The token is attached to req.token by authenticateToken middleware
    const token = req.token;
    if (!token) {
      return res.status(400).json({ message: 'No token provided for logout.' });
    }
    const success = await userService.logoutUser(token);
    if (success) {
      res.status(200).json({ message: 'Logged out successfully' });
    } else {
      res.status(500).json({ message: 'Failed to invalidate token' });
    }
  } catch (error) {
    logger.error('Error during user logout:', error.message);
    next(error);
  }
};


const getUser = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ message: 'Invalid User ID' });
    }
    const user = await userService.getUserById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    // Only return non-sensitive data
    const { passwordHash, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    logger.error(`Error getting user by ID ${req.params.id}:`, error.message);
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const reportDate = req.query.date ? new Date(req.query.date) : new Date();
    if (isNaN(reportDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
    }
    const report = await userService.getAnalyticsReport(reportDate);
    res.json(report);
  } catch (error) {
    logger.error('Error getting analytics report:', error.message);
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  logout, // <-- EXPORT NEW METHOD
  getUser,
  getAnalytics
};