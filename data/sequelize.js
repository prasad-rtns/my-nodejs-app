// data/sequelize.js
const { Sequelize, DataTypes } = require('sequelize');
const config = require('config');
const { createLogger } = require('../utils/logger');

const sequelizeConfig = config.get('sequelize');
const sequelizeLogger = createLogger('sequelize', 'sequelize.log', 'debug');

// Initialize Sequelize
const sequelize = new Sequelize({
  dialect: sequelizeConfig.dialect,
  host: sequelizeConfig.host,
  port: sequelizeConfig.port,
  username: sequelizeConfig.username,
  password: sequelizeConfig.password,
  database: sequelizeConfig.database,
  pool: sequelizeConfig.pool,
  logging: msg => sequelizeLogger.debug(msg)
});

// --- Define Models ---

// Define Task Model (existing)
const Task = sequelize.define('Task', {
  TaskId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'TaskId'
  },
  Title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'Title'
  },
  Description: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'Description'
  },
  Status: {
    type: DataTypes.STRING(50),
    defaultValue: 'Pending',
    validate: {
      isIn: [['Pending', 'InProgress', 'Completed', 'Cancelled']]
    },
    field: 'Status'
  },
  DueDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'DueDate'
  },
  AssignedToEmployeeId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'AssignedToEmployeeId'
  },
  CreatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'CreatedAt'
  },
  UpdatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'UpdatedAt'
  }
}, {
  tableName: 'Tasks',
  timestamps: true,
  createdAt: 'CreatedAt',
  updatedAt: 'UpdatedAt'
});

// Define Employee model for association purposes (existing)
const Employee = sequelize.define('Employee', {
  EmployeeId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    field: 'EmployeeId'
  },
  FirstName: {
    type: DataTypes.STRING(50),
    field: 'FirstName'
  },
  LastName: {
    type: DataTypes.STRING(50),
    field: 'LastName'
  }
}, {
  tableName: 'Employees',
  timestamps: false
});

// Define Product Model <-- NEW
// Define Product Model (existing, remove ImageUrl field as it's now in ProductImage)
const Product = sequelize.define('Product', {
  ProductId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'ProductId'
  },
  Name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    field: 'Name'
  },
  Description: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'Description'
  },
  Price: {
    type: DataTypes.DECIMAL(18, 2),
    allowNull: false,
    field: 'Price'
  },
  Stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    field: 'Stock'
  },
  Category: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'Category'
  },
  // ImageUrl field is REMOVED from here, now in ProductImage model
  CreatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'CreatedAt'
  },
  UpdatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'UpdatedAt'
  }
}, {
  tableName: 'Products',
  timestamps: true,
  createdAt: 'CreatedAt',
  updatedAt: 'UpdatedAt'
});

// Define ProductImage Model <-- NEW
const ProductImage = sequelize.define('ProductImage', {
  ImageId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'ImageId'
  },
  ProductId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'ProductId'
  },
  ImageUrl: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'ImageUrl'
  },
  IsPrimary: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'IsPrimary'
  },
  CreatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'CreatedAt'
  }
}, {
  tableName: 'ProductImages', // Explicitly define table name
  timestamps: false // We manage CreatedAt manually, no UpdatedAt
});


// --- Define Associations (existing) ---
Task.belongsTo(Employee, {
  foreignKey: 'AssignedToEmployeeId',
  targetKey: 'EmployeeId',
  as: 'assignee'
});
Employee.hasMany(Task, {
  foreignKey: 'AssignedToEmployeeId',
  sourceKey: 'EmployeeId',
  as: 'tasks'
});

// Product has many ProductImages <-- NEW ASSOCIATION
Product.hasMany(ProductImage, {
  foreignKey: 'ProductId',
  as: 'images', // Alias for eager loading
  onDelete: 'CASCADE' // If a product is deleted, its images are also deleted
});
ProductImage.belongsTo(Product, {
  foreignKey: 'ProductId'
});

// --- Authenticate and Sync ---
const connectSequelize = async () => {
  try {
    await sequelize.authenticate();
    sequelizeLogger.info('Sequelize connection has been established successfully.');
    // await sequelize.sync({ alter: true }); // Use { alter: true } in dev to update schema
    // In production, manage migrations separately (e.g., using Umzug)
    sequelizeLogger.info('Sequelize models synchronized with database (if enabled).');
  } catch (error) {
    sequelizeLogger.error('Unable to connect to the database with Sequelize:', error);
    throw error;
  }
};

const closeSequelizeConnection = async () => {
  try {
    await sequelize.close();
    sequelizeLogger.info('Sequelize connection closed.');
  } catch (error) {
    sequelizeLogger.error('Error closing Sequelize connection:', error);
  }
};

module.exports = {
  sequelize,
  Task,
  Employee,
  Product, // <-- EXPORT NEW PRODUCT MODEL
  ProductImage, // <-- EXPORT NEW PRODUCTIMAGE MODEL
  connectSequelize,
  closeSequelizeConnection
};