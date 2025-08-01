// data/mongoConnection.js
const mongoose = require('mongoose');
const config = require('config');
const { createLogger } = require('../utils/logger');

const mongoConfig = config.get('mongodb');
const mongoLogger = createLogger('mongodb', 'mongodb.log', 'info'); // Custom logger for MongoDB

// Define Mongoose Schema for Complaint
const ComplaintSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, auto: true }, // MongoDB's default _id
  sqlComplaintId: { type: Number, required: false, unique: true, sparse: true }, // To link to MS SQL ComplaintId
  title: { type: String, required: true },
  description: { type: String },
  status: { type: String, enum: ['Open', 'InProgress', 'Resolved', 'Closed'], default: 'Open' },
  reportedBy: { type: String },
  contactEmail: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }); // Mongoose manages timestamps

// Create Mongoose Model
const Complaint = mongoose.model('Complaint', ComplaintSchema);

// --- NEW: Define Mongoose Schema for CandidateInterview ---
const CandidateInterviewSchema = new mongoose.Schema({
  candidateName: { type: String, required: true, trim: true },
  interviewerName: { type: String, required: true, trim: true },
  interviewDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ['Scheduled', 'Completed', 'Canceled', 'No Show'],
    default: 'Scheduled',
    required: true
  },
  notes: { type: String, trim: true },
  score: { type: Number, min: 0, max: 10, default: 0 },
  feedback: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } });

// Create Mongoose Model
const CandidateInterview = mongoose.model('CandidateInterview', CandidateInterviewSchema);

const connectMongoDB = async () => {
  try {
    await mongoose.connect(mongoConfig.uri, mongoConfig.options);
    mongoLogger.info('MongoDB connection has been established successfully.');
  } catch (error) {
    mongoLogger.error('Unable to connect to MongoDB:', error);
    throw error;
  }
};

const closeMongoDBConnection = async () => {
  try {
    await mongoose.disconnect();
    mongoLogger.info('MongoDB connection closed.');
  } catch (error) {
    mongoLogger.error('Error closing MongoDB connection:', error);
  }
};

module.exports = {
  connectMongoDB,
  closeMongoDBConnection,
  Complaint, // Export the Mongoose model
  CandidateInterview // <-- Export the new Mongoose model
};