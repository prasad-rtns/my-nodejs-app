// server.js
require('dotenv').config();
require('express-async-errors'); // <--- CRITICAL: MUST BE THE VERY FIRST LINE
const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('config');
const logger = require('./utils/logger'); // Assuming logger.js is as provided

const { initializeDatabaseConnections, closeAllConnections } = require('./data/dbConnections');
const { connectSequelize, closeSequelizeConnection } = require('./data/sequelize');
const { connectMongoDB, closeMongoDBConnection } = require('./data/mongoConnection');

// Swagger UI imports
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

// Routes
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes'); // SQL SP
const departmentRoutes = require('./routes/departmentRoutes'); // SQL Departments
const taskRoutes = require('./routes/taskRoutes'); // Sequelize Tasks
const blogPostRoutes = require('./routes/blogPostRoutes'); //SQL Blog Posts
const productRoutes = require('./routes/productRoutes'); // Sequelize Products
const complaintRoutes = require('./routes/complaintRoutes'); // SQL + MongoDB Complaints
const candidateInterviewRoutes = require('./routes/candidateInterviewRoutes'); // MongoDB
//const aiRoutes = require('./routes/aiRoutes'); // Add this line

const app = express();
const PORT = config.get('port');
const NODE_ENV = config.util.getEnv('NODE_ENV'); // Get environment from config

console.log(`Starting server in ${NODE_ENV} mode...`);

// Middlewares
app.use(cors());
// Replace bodyParser.json() with express.json()
app.use(express.json());
// If you also need to parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'public' directory (important for error pages)
app.use(express.static(path.join(__dirname, 'public')));

// Basic health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// Swagger UI setup
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/blogs', blogPostRoutes);
app.use('/api/products', productRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/interviews', candidateInterviewRoutes);
//app.use('/api/ai', aiRoutes); // Add this line

// --- Custom Error Handling ---

// 404 Not Found Handler (MUST BE PLACED AFTER ALL ROUTES)
app.use((req, res, next) => {
  logger.warn(`404 Not Found: ${req.method} ${req.originalUrl}`);
  // For API requests, always return JSON
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({ status: 'error', statusCode: 404, message: 'API endpoint not found' });
  }

  // For non-API requests, decide based on accepts header
  if (req.accepts('html')) {
    res.status(404).sendFile(path.join(__dirname, 'public', 'errors', '404.html'));
  } else if (req.accepts('json')) {
    res.status(404).json({ status: 'error', statusCode: 404, message: 'Resource not found' });
  } else {
    res.status(404).type('txt').send('Not Found');
  }
});

// Centralized Error Handling Middleware (MUST BE PLACED LAST)
// It catches errors passed via next(err) from other middlewares/routes
app.use((err, req, res, next) => {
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

  // Handle specific types of errors gracefully (add more as needed)
  if (err.name === 'SequelizeUniqueConstraintError') {
      statusCode = 409; // Conflict
      message = 'A resource with this unique identifier already exists.';
      if (err.errors && err.errors.length > 0) {
          message = err.errors.map(e => e.message).join(', ');
      }
  } else if (err.name === 'SequelizeValidationError') {
      statusCode = 400; // Bad Request
      message = 'Validation failed: ' + err.errors.map(e => e.message).join(', ');
  } else if (err.name === 'SequelizeForeignKeyConstraintError') {
      statusCode = 400; // Bad Request
      message = 'Foreign key constraint failed. Related resource not found or cannot be deleted.';
  } else if (err.name === 'CastError' && err.kind === 'ObjectId') { // Mongoose invalid ID
      statusCode = 400;
      message = 'Invalid ID format.';
  } else if (err.name === 'ValidationError' && err._message && err._message.includes('validation failed')) { // Mongoose validation
      statusCode = 400;
      message = err._message;
  } else if (err.name === 'MulterError') { // File upload errors
      statusCode = 400;
      message = `File upload error: ${err.message}`;
  } else if (err.message.includes('EADDRINUSE')) { // Specific check for port in use if it ever reaches here
      statusCode = 500; // Should be caught earlier, but as a fallback
      message = 'Server port is already in use.';
  }


  // Decide whether to send HTML or JSON based on client's 'Accept' header
  // Prioritize JSON for API calls if possible
  if (req.accepts('json') || req.originalUrl.startsWith('/api/')) {
    res.status(statusCode).json({
      status: 'error',
      statusCode: statusCode,
      message: message,
      // Only send stack trace in development mode for security
      ...(NODE_ENV === 'development' && { stack: err.stack })
    });
  } else {
    // For HTML clients or other types, serve a generic error page
    let errorPage = '500.html'; // Default to generic 500
    if (statusCode === 400) errorPage = '400.html'; // Assuming you create a 400.html
    else if (statusCode === 401) errorPage = '401.html'; // Assuming you create a 401.html
    else if (statusCode === 403) errorPage = '403.html'; // Assuming you create a 403.html
    // 404 is handled by the specific 404 middleware above
    
    // Ensure the path exists before sending
    const errorHtmlPath = path.join(__dirname, 'public', 'errors', errorPage);
    res.status(statusCode).sendFile(errorHtmlPath);
  }
});


// --- Start Server and Handle Database Connections ---
let server; // Declare server variable here so it's accessible globally

Promise.all([
  connectMongoDB(), // MongoDB connection
  initializeDatabaseConnections(), // MS SQL pools
  //connectSequelize(), // Sequelize (MS SQL)
]).then(() => {
  logger.info('All database connections (MS SQL, Sequelize, MongoDB) established successfully.');
  // Start the server ONLY after database connections are established
  server = app.listen(PORT, () => { // <--- CORRECT LOCATION FOR APP.LISTEN
    logger.info(`Server running on port ${PORT} in ${NODE_ENV} mode.`);
  });
}).catch(err => {
  logger.error('Failed to establish one or more database connections. Shutting down.', err);
  process.exit(1); // Exit if critical connections fail on startup
});


// --- Global Uncaught Exception and Unhandled Rejection Handlers ---
// These are for capturing fatal errors that bypassed your middleware.
// While they can prevent immediate crashes, they signify a serious bug
// and often indicate an unrecoverable state. Node.js documentation
// generally recommends exiting for stability after such errors.
// For the explicit request "should not stop," we'll modify the exit behavior
// based on NODE_ENV.

process.on('uncaughtException', (err) => {
  // Log the exception details
  logger.error('UNCAUGHT EXCEPTION! Application state might be corrupted.', {
    error: err,
    stack: err.stack,
    timestamp: new Date().toISOString()
  });

  if (NODE_ENV === 'development') {
    logger.warn('Continuing in development after uncaughtException. Nodemon should handle restart.');
    // Do NOT call process.exit(1) here in development if using nodemon
    // to allow nodemon to restart the application.
  } else {
    // In production, exit to ensure a clean slate, letting process manager restart.
    logger.error('Exiting process due to uncaughtException in production.');
    if (server) { // Ensure server exists before trying to close
        server.close(() => { // Attempt to gracefully close existing connections
            process.exit(1); // Then exit
        });
    } else {
        process.exit(1); // If server never started, just exit
    }
  }
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('UNHANDLED REJECTION! Application state might be corrupted.', {
    reason: reason,
    promise: promise,
    stack: reason instanceof Error ? reason.stack : null,
    timestamp: new Date().toISOString()
  });

  if (NODE_ENV === 'development') {
    logger.warn('Continuing in development after unhandledRejection.');
  } else {
    // In production, you might still exit for stability or rely on external monitoring.
    // For now, we'll just log and continue, as express-async-errors mitigates common issues.
    // If it's a critical unhandled rejection (e.g., DB connection completely lost)
    // you might consider `server.close(() => process.exit(1));`
  }
});


// --- Graceful Shutdown on OS Signals (SIGTERM, SIGINT) ---
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received. Initiating graceful shutdown...');
  await closeAllConnections(); // Close mssql pools
  await closeSequelizeConnection(); // Close Sequelize connection
  await closeMongoDBConnection(); // Close MongoDB connection
  if (server) { // Ensure server exists before trying to close
      server.close(() => { // Close the HTTP server
        logger.info('Server closed. Exiting process.');
        process.exit(0);
      });
  } else {
      logger.info('Server not started. Exiting process.');
      process.exit(0);
  }
});

process.on('SIGINT', async () => {
  logger.info('SIGINT signal received. Initiating graceful shutdown...');
  await closeAllConnections(); // Close mssql pools
  await closeSequelizeConnection(); // Close Sequelize connection
  await closeMongoDBConnection(); // Close MongoDB connection
  if (server) { // Ensure server exists before trying to close
      server.close(() => { // Close the HTTP server
        logger.info('Server closed. Exiting process.');
        process.exit(0);
      });
  } else {
      logger.info('Server not started. Exiting process.');
      process.exit(0);
  }
});