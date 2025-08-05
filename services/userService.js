// services/userService.js
const userQueries = require('../data/userQueries');
const { hash, compare } = require('bcryptjs');
const cache = require('../utils/cache');
const jwtUtil = require('../utils/jwt');
const logger = require('../utils/logger');
const tokenBlacklist = require('../utils/tokenBlacklist'); // <-- NEW: Import tokenBlacklist

const CACHE_TTL = 3600; // 1 hour

const getUserById = async (userId) => {
  const cacheKey = `user:${userId}`;
  let user = await cache.getCache(cacheKey);

  if (user) {
    logger.info(`User ${userId} found in cache.`);
    return user;
  }

  user = await userQueries.getUserById(userId, 'mainDb');
  if (user) {
    await cache.setCache(cacheKey, user, CACHE_TTL);
  }
  return user;
};

const getUserByEmail = async (email) => {
  const cacheKey = `user_email:${email}`;
  let user = await cache.getCache(cacheKey);

  if (user && false) {
    logger.info(`User by email ${email} found in cache.`);
    return user;
  }

  user = await userQueries.getUserByEmail(email, 'mainDb');

  if (user && false) {
    await cache.setCache(cacheKey, user, CACHE_TTL);
  }
  return user;
};

const createUser = async (userData) => {
  const { username, email, password, role = 'user' } = userData;
  const passwordHash = await hash(password, 10);
  const newUserId = await userQueries.createUser(username, email, passwordHash, role, 'mainDb');
  await cache.deleteCache(`user_email:${email}`);
  return { id: newUserId, username, email, role };
};

const loginUser = async (email, password) => {
  const user = await getUserByEmail(email);
  if (!user) {
    return null;
  }

  const isMatch = await compare(password, user.PasswordHash);
  if (!isMatch) {
    return null;
  }

  const token = jwtUtil.generateToken({ id: user.UserId, username: user.Username, role: user.Role });
  return { user: { id: user.UserId, username: user.Username, email: user.Email, role: user.Role }, token };
};

const logoutUser = async (token) => { // <-- NEW: Logout function
  const success = await tokenBlacklist.addToBlacklist(token);
  return success;
};

const getAnalyticsReport = async (reportDate) => {
  const report = await userQueries.getDailyActiveUsers(reportDate, 'analyticsDb');
  return report;
};

module.exports = {
  getUserById,
  getUserByEmail,
  createUser,
  loginUser,
  logoutUser, // <-- EXPORT NEW FUNCTION
  getAnalyticsReport
};