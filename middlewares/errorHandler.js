const logger = require('../utils/logger'); // Assuming you have a logger utility

const errorHandler = (err, req, res, next) => {
    // Log the error for internal debugging
    logger.error(`Error in API: ${err.message}`, {
        error: err,
        url: req.originalUrl,
        method: req.method,
        ip: req.ip,
        stack: err.stack // Include stack trace for detailed debugging
    });

    // Determine the status code and message
    let statusCode = err.statusCode || 500; // Default to 500 Internal Server Error
    let message = err.message || 'An unexpected error occurred.';

    // Handle specific types of errors gracefully
    if (err.name === 'SequelizeUniqueConstraintError') {
        statusCode = 409; // Conflict
        message = 'A resource with this unique identifier already exists.';
        // You might want to format details for specific fields
        if (err.errors && err.errors.length > 0) {
            message = err.errors.map(e => e.message).join(', ');
        }
    } else if (err.name === 'SequelizeValidationError') {
        statusCode = 400; // Bad Request
        message = 'Validation failed: ' + err.errors.map(e => e.message).join(', ');
    } else if (err.name === 'SequelizeForeignKeyConstraintError') {
        statusCode = 400; // Bad Request
        message = 'Foreign key constraint failed. Related resource not found or cannot be deleted.';
    } else if (err.name === 'CastError' && err.kind === 'ObjectId') {
        // For Mongoose invalid ObjectIDs
        statusCode = 400; // Bad Request
        message = 'Invalid ID format.';
    } else if (err.name === 'ValidationError' && err._message && err._message.includes('validation failed')) {
        // For Mongoose validation errors
        statusCode = 400; // Bad Request
        message = err._message; // Mongoose validation message
    } else if (err.name === 'MulterError') {
        statusCode = 400; // Bad Request
        message = `File upload error: ${err.message}`;
    }


    // Send the error response to the client
    res.status(statusCode).json({
        status: 'error',
        statusCode: statusCode,
        message: message,
        // In development, you might send the stack trace for easier debugging
        // In production, avoid sending stack traces to clients for security
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
};

module.exports = errorHandler;