// config/default.js
module.exports = {
  port: process.env.PORT || 4000,
  databases: {
    mainDb: {
      user: process.env.DB_MAIN_USER || 'sa',
      password: process.env.DB_MAIN_PASSWORD || 'YourMainDbStrongPassword!',
      server: process.env.DB_MAIN_SERVER || 'localhost',
      database: process.env.DB_MAIN_DATABASE || 'NodeJSDemoDB',
      options: {
        encrypt: false,
        trustServerCertificate: true
      },
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
      }
    },
    analyticsDb: {
      user: process.env.DB_ANALYTICS_USER || 'sa',
      password: process.env.DB_ANALYTICS_PASSWORD || 'YourAnalyticsDbStrongPassword!',
      server: process.env.DB_ANALYTICS_SERVER || 'localhost,1434',
      database: process.env.DB_ANALYTICS_DATABASE || 'AnalyticsDB',
      options: {
        encrypt: false,
        trustServerCertificate: true
      },
      pool: {
        max: 5,
        min: 0,
        idleTimeoutMillis: 15000
      }
    }
  },
  sequelize: {
    dialect: 'mssql',
    host: process.env.DB_MAIN_SERVER || 'localhost',
    port: process.env.DB_MAIN_PORT || 1433,
    username: process.env.DB_MAIN_USER || 'sa',
    password: process.env.DB_MAIN_PASSWORD || 'YourMainDbStrongPassword!',
    database: process.env.DB_MAIN_DATABASE || 'NodeJSDemoDB',
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    logging: false
  },
  mongodb: { // <-- NEW: MongoDB configuration
    uri: process.env.MONGO_URI || 'mongodb://localhost:27017/NodeJSDemoMongoDB',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    }
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'yourSuperSecretKey',
    expiresIn: '1h'
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  },
  logLevel: process.env.LOG_LEVEL || 'info',
  profiler: {
    enabled: process.env.PROFILER_ENABLED === 'true' || false
  },
  roles: {
    hierarchy: {
      'admin': ['user'],
      'user': [],
    }
  }
};