// middlewares/profiler.js
const logger = require('../utils/logger');
const config = require('config'); // <-- IMPORT CONFIG

const isProfilerEnabled = config.get('profiler.enabled'); // <-- GET THE CONFIG VALUE

const profiler = (req, res, next) => {
  if (!isProfilerEnabled) { // <-- CHECK IF PROFILER IS DISABLED
    return next(); // If disabled, just move to the next middleware
  }

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const end = process.hrtime.bigint();
    const duration = Number(end - start) / 1_000_000; // Convert nanoseconds to milliseconds
    logger.info(`Request ${req.method} ${req.originalUrl} took ${duration.toFixed(3)} ms`);
  });

  next();
};

module.exports = profiler;