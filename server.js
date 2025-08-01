// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path'); // <-- IMPORT PATH MODULE
const config = require('config');
const logger = require('./utils/logger');
// const errorHandler = require('./middlewares/errorHandler'); // We'll modify this or replace it

const { initializeDatabaseConnections, closeAllConnections } = require('./data/dbConnections');
const { connectSequelize, closeSequelizeConnection } = require('./data/sequelize');
const { connectMongoDB, closeMongoDBConnection } = require('./data/mongoConnection'); // <-- NEW: MongoDB

// Swagger UI imports
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

// Routes
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const taskRoutes = require('./routes/taskRoutes'); // <-- NEW: Task routes
const blogPostRoutes = require('./routes/blogPostRoutes'); // <-- NEW
const productRoutes = require('./routes/productRoutes'); // <-- NEW: Product routes
const complaintRoutes = require('./routes/complaintRoutes'); // <-- NEW: Complaint routes
const candidateInterviewRoutes = require('./routes/candidateInterviewRoutes'); // <-- NEW: Import new routes

const app = express();
const PORT = config.get('port');

// Middlewares
app.use(cors());
app.use(bodyParser.json());

// Serve static files from the 'public' directory (important for error pages)
app.use(express.static(path.join(__dirname, 'public'))); // <-- NEW: Serve static files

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
app.use('/api/tasks', taskRoutes); // <-- NEW: Use task routes
app.use('/api/blogs', blogPostRoutes); // <-- NEW: Use blog post routes
app.use('/api/products', productRoutes); // <-- NEW: Use product routes
app.use('/api/complaints', complaintRoutes); // <-- NEW: Use complaint routes
app.use('/api/interviews', candidateInterviewRoutes); // <-- NEW: Use the new routes
// --- Custom Error Handling ---

// 404 Not Found Handler (MUST BE PLACED AFTER ALL ROUTES)
app.use((req, res, next) => {
  logger.warn(`404 Not Found: ${req.method} ${req.originalUrl}`);
  // Check if the client expects HTML or JSON
  if (req.accepts('html')) {
    res.status(404).sendFile(path.join(__dirname, 'public', 'errors', '404.html'));
  } else if (req.accepts('json')) {
    res.status(404).json({ message: 'Resource not found' });
  } else {
    res.status(404).type('txt').send('Not Found');
  }
});

// Centralized Error Handling Middleware (MUST BE PLACED LAST)
// It catches errors passed via next(err) from other middlewares/routes
app.use((err, req, res, next) => {
  logger.error(`Unhandled Error: ${err.message}`, {
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip
  });

  const statusCode = err.status || 500;

  // Decide whether to send HTML or JSON based on client's 'Accept' header
  if (req.accepts('html')) {
    // For 5xx errors, redirect to a generic 500 page
    if (statusCode >= 500 && statusCode < 600) {
      res.status(statusCode).sendFile(path.join(__dirname, 'public', 'errors', '500.html'));
    } else if (statusCode === 400) { // Example: specific page for 400
       // You could create a 400.html, for now redirect to 500 or keep JSON
       res.status(statusCode).sendFile(path.join(__dirname, 'public', 'errors', '500.html'));
    }
    // For other error codes not explicitly handled with a custom page, you might
    // still default to a generic error page or let the next middleware handle if any
    else {
      res.status(statusCode).sendFile(path.join(__dirname, 'public', 'errors', '500.html')); // Fallback to 500 page for other HTML errors
    }
  } else if (req.accepts('json')) {
    res.status(statusCode).json({
      message: err.message,
      // In production, avoid sending stack trace to client
      ...(config.util.getEnv('NODE_ENV') === 'development' && { stack: err.stack })
    });
  } else {
    // Fallback for other content types
    res.status(statusCode).type('txt').send(err.message);
  }
});

// Centralized error handling middleware (should be last)
app.use(errorHandler);

// Start the server after all DB connections are established
// initializeDatabaseConnections().then(() => {
//   logger.info('All MS SQL Databases connected successfully.');
//   app.listen(PORT, () => {
//     logger.info(`Server running on port ${PORT} in ${config.util.getEnv('NODE_ENV')} mode.`);
//   });
// }).catch(err => {
//   logger.error('Failed to connect to one or more MS SQL Databases:', err);
//   process.exit(1);
// });

// Start the server after all DB connections are established (both mssql and Sequelize)
// Start the server after all DB connections are established
Promise.all([
  initializeDatabaseConnections(), // MS SQL pools
  connectSequelize(), // Sequelize (MS SQL)
  connectMongoDB() // <-- NEW: MongoDB connection
]).then(() => {
  logger.info('All database connections (MS SQL, Sequelize, MongoDB) established successfully.');
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} in ${config.util.getEnv('NODE_ENV')} mode.`);
  });
}).catch(err => {
  logger.error('Failed to establish one or more database connections:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received. Closing connections...');
  await closeAllConnections(); // Close mssql pools
  await closeSequelizeConnection(); // Close Sequelize connection
  await closeMongoDBConnection(); // <-- NEW: Close MongoDB connection
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT signal received. Closing connections...');
  await closeAllConnections(); // Close mssql pools
  await closeSequelizeConnection(); // Close Sequelize connection
  await closeMongoDBConnection(); // <-- NEW: Close MongoDB connection
  process.exit(0);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});