const logger = require('../utils/logger');

const requestLogger = (req, res, next) => {
  logger.info(`Incoming Request: ${req.method} ${req.originalUrl}`);
  logger.debug('Request Body:', req.body);
  logger.debug('Request Params:', req.params);
  logger.debug('Request Query:', req.query);
  next();
};

module.exports = requestLogger;