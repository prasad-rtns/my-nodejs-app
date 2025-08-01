// utils/tokenBlacklist.js
const cache = require('./cache'); // Your Redis client
const jwt = require('jsonwebtoken'); // To decode JWT and get expiry
const logger = require('./logger');
const config = require('config');

// The JWT secret is needed to verify (decode) the token to get its expiry.
// Ensure this matches the secret used in your jwt.js utility.
const JWT_SECRET = config.get('jwt.secret');

/**
 * Adds a JWT to the blacklist in Redis.
 * The token will be blacklisted until its original expiration time.
 * @param {string} token The JWT to blacklist.
 */
const addToBlacklist = async (token) => {
  try {
    // Decode the token to get its expiration time (exp claim)
    const decoded = jwt.decode(token); // Use decode without verify to just get payload
    if (!decoded || !decoded.exp) {
      logger.warn('Attempted to blacklist an invalid or malformed token (no exp claim).');
      return false;
    }

    const expirationTimeSeconds = decoded.exp; // expiration in seconds since epoch
    const currentTimeSeconds = Math.floor(Date.now() / 1000); // current time in seconds since epoch

    // Calculate remaining time in seconds
    const expiresIn = expirationTimeSeconds - currentTimeSeconds;

    if (expiresIn <= 0) {
      logger.warn('Attempted to blacklist an already expired token.');
      return false; // Token is already expired, no need to blacklist
    }

    // Store the token in Redis with its remaining validity as TTL
    // The key is 'blacklist:{token}', value can be 'true' or 'revoked'
    await cache.setCache(`blacklist:${token}`, 'revoked', expiresIn);
    logger.info(`Token blacklisted for ${expiresIn} seconds.`);
    return true;
  } catch (error) {
    logger.error('Error blacklisting token:', error.message);
    // If jwt.decode fails (e.g., malformed token), it will throw
    return false;
  }
};

/**
 * Checks if a JWT is present in the blacklist.
 * @param {string} token The JWT to check.
 * @returns {Promise<boolean>} True if the token is blacklisted, false otherwise.
 */
const isBlacklisted = async (token) => {
  try {
    const blacklisted = await cache.getCache(`blacklist:${token}`);
    return blacklisted !== null;
  } catch (error) {
    logger.error('Error checking token against blacklist:', error.message);
    return false; // Assume not blacklisted on error to avoid blocking valid tokens
  }
};

module.exports = {
  addToBlacklist,
  isBlacklisted,
};