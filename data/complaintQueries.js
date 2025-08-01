// data/complaintQueries.js
const { getSqlRequest, sql } = require('./dbConnections'); // For MS SQL
const { Complaint: MongoComplaint } = require('./mongoConnection'); // For MongoDB
const logger = require('../utils/logger');
const { v4: uuidv4 } = require('uuid'); // For unique IDs if needed, though Mongo ObjectId is good

const MS_SQL_DB_NAME = 'mainDb';

const createComplaint = async (complaintData) => {
  let sqlComplaintId = null;
  let mongoDocId = null;

  try {
    // --- 1. Insert into MS SQL (Primary Read Source) ---
    const msSqlRequest = await getSqlRequest(MS_SQL_DB_NAME);
    const msSqlResult = await msSqlRequest
      .input('Title', sql.NVarChar(255), complaintData.title)
      .input('Description', sql.NVarChar(sql.MAX), complaintData.description)
      .input('Status', sql.NVarChar(50), complaintData.status)
      .input('ReportedBy', sql.NVarChar(100), complaintData.reportedBy)
      .input('ContactEmail', sql.NVarChar(100), complaintData.contactEmail)
      .query(`
        INSERT INTO Complaints (Title, Description, Status, ReportedBy, ContactEmail)
        VALUES (@Title, @Description, @Status, @ReportedBy, @ContactEmail);
        SELECT SCOPE_IDENTITY() AS ComplaintId;
      `);
    sqlComplaintId = msSqlResult.recordset[0].ComplaintId;
    logger.info(`Complaint created in MS SQL with ID: ${sqlComplaintId}`);

    // --- 2. Insert into MongoDB (Secondary Write) ---
    const mongoComplaint = new MongoComplaint({
      sqlComplaintId: sqlComplaintId, // Link to MS SQL ID
      title: complaintData.title,
      description: complaintData.description,
      status: complaintData.status,
      reportedBy: complaintData.reportedBy,
      contactEmail: complaintData.contactEmail,
      createdAt: new Date(), // Match MS SQL's auto-generated date as closely as possible
      updatedAt: new Date()
    });
    const savedMongoComplaint = await mongoComplaint.save();
    mongoDocId = savedMongoComplaint._id;
    logger.info(`Complaint created in MongoDB with _id: ${mongoDocId}`);

    // --- 3. Update MS SQL with MongoDB's _id ---
    const updateMsSqlRequest = await getSqlRequest(MS_SQL_DB_NAME);
    await updateMsSqlRequest
      .input('ComplaintId', sql.Int, sqlComplaintId)
      .input('MongoDocId', sql.NVarChar(24), mongoDocId.toString())
      .query(`UPDATE Complaints SET MongoDocId = @MongoDocId WHERE ComplaintId = @ComplaintId;`);
    logger.info(`MS SQL Complaint ${sqlComplaintId} updated with MongoDocId: ${mongoDocId}`);

    return { ComplaintId: sqlComplaintId, MongoDocId: mongoDocId.toString(), ...complaintData };

  } catch (err) {
    logger.error('Error in createComplaint (dual-write failed):', err.message);
    // If MS SQL insert succeeded but MongoDB failed, you'd need a recovery mechanism.
    // For this example, we log and re-throw, assuming MS SQL is the primary source.
    // In a real app, consider:
    // - Retrying MongoDB insert
    // - Storing a "pending MongoDB sync" flag in MS SQL
    // - Using a message queue (e.g., Kafka, RabbitMQ) for eventual consistency
    throw err;
  }
};

const getComplaintById = async (complaintId) => {
  try {
    // --- ONLY READ FROM MS SQL ---
    const msSqlRequest = await getSqlRequest(MS_SQL_DB_NAME);
    const result = await msSqlRequest
      .input('ComplaintId', sql.Int, complaintId)
      .query(`SELECT ComplaintId, Title, Description, Status, ReportedBy, ContactEmail, MongoDocId, CreatedAt, UpdatedAt FROM Complaints WHERE ComplaintId = @ComplaintId`);
    return result.recordset[0];
  } catch (err) {
    logger.error('Error in getComplaintById (MS SQL read failed):', err.message);
    throw err;
  }
};

const getAllComplaints = async () => {
  try {
    // --- ONLY READ FROM MS SQL ---
    const msSqlRequest = await getSqlRequest(MS_SQL_DB_NAME);
    const result = await msSqlRequest
      .query(`SELECT ComplaintId, Title, Description, Status, ReportedBy, ContactEmail, MongoDocId, CreatedAt, UpdatedAt FROM Complaints ORDER BY CreatedAt DESC`);
    return result.recordset;
  } catch (err) {
    logger.error('Error in getAllComplaints (MS SQL read failed):', err.message);
    throw err;
  }
};

const updateComplaint = async (complaintId, complaintData) => {
  let msSqlRowsAffected = 0;
  let mongoDocId = null;

  try {
    // --- 1. Get existing complaint to find MongoDocId ---
    const existingComplaint = await getComplaintById(complaintId);
    if (!existingComplaint) {
      return false; // Complaint not found in MS SQL
    }
    mongoDocId = existingComplaint.MongoDocId;

    // --- 2. Update in MS SQL (Primary Read Source) ---
    const msSqlRequest = await getSqlRequest(MS_SQL_DB_NAME);
    let updateFields = [];
    if (complaintData.title !== undefined) updateFields.push('Title = @Title');
    if (complaintData.description !== undefined) updateFields.push('Description = @Description');
    if (complaintData.status !== undefined) updateFields.push('Status = @Status');
    if (complaintData.reportedBy !== undefined) updateFields.push('ReportedBy = @ReportedBy');
    if (complaintData.contactEmail !== undefined) updateFields.push('ContactEmail = @ContactEmail');
    updateFields.push('UpdatedAt = GETDATE()');

    if (updateFields.length === 1 && updateFields[0] === 'UpdatedAt = GETDATE()') {
      return false; // No actual data fields to update
    }

    const msSqlQuery = `
      UPDATE Complaints
      SET ${updateFields.join(', ')}
      WHERE ComplaintId = @ComplaintId;
      SELECT @@ROWCOUNT AS RowsAffected;
    `;

    msSqlRequest.input('ComplaintId', sql.Int, complaintId);
    if (complaintData.title !== undefined) msSqlRequest.input('Title', sql.NVarChar(255), complaintData.title);
    if (complaintData.description !== undefined) msSqlRequest.input('Description', sql.NVarChar(sql.MAX), complaintData.description);
    if (complaintData.status !== undefined) msSqlRequest.input('Status', sql.NVarChar(50), complaintData.status);
    if (complaintData.reportedBy !== undefined) msSqlRequest.input('ReportedBy', sql.NVarChar(100), complaintData.reportedBy);
    if (complaintData.contactEmail !== undefined) msSqlRequest.input('ContactEmail', sql.NVarChar(100), complaintData.contactEmail);

    const msSqlUpdateResult = await msSqlRequest.query(msSqlQuery);
    msSqlRowsAffected = msSqlUpdateResult.recordset[0].RowsAffected;

    if (msSqlRowsAffected === 0) {
      return false; // MS SQL update failed (e.g., complaintId not found)
    }
    logger.info(`Complaint ${complaintId} updated in MS SQL.`);

    // --- 3. Update in MongoDB (Secondary Write) ---
    if (mongoDocId) {
      const updatedMongoComplaint = await MongoComplaint.findByIdAndUpdate(
        mongoDocId,
        { ...complaintData, updatedAt: new Date() }, // Mongoose will update updatedAt automatically if timestamps are true
        { new: true, runValidators: true }
      );
      if (updatedMongoComplaint) {
        logger.info(`Complaint ${mongoDocId} updated in MongoDB.`);
      } else {
        logger.warn(`MongoDB document with _id ${mongoDocId} not found for update (MS SQL ID: ${complaintId}).`);
      }
    } else {
      logger.warn(`No MongoDocId found for MS SQL Complaint ${complaintId}. Skipping MongoDB update.`);
    }

    return msSqlRowsAffected > 0;

  } catch (err) {
    logger.error('Error in updateComplaint (dual-write failed):', err.message);
    // If MS SQL update succeeded but MongoDB failed, you have an inconsistency.
    // A robust solution would involve retries or a reconciliation process.
    throw err;
  }
};

const deleteComplaint = async (complaintId) => {
  let msSqlRowsDeleted = 0;
  let mongoDocId = null;

  try {
    // --- 1. Get existing complaint to find MongoDocId ---
    const existingComplaint = await getComplaintById(complaintId);
    if (!existingComplaint) {
      return false; // Complaint not found in MS SQL
    }
    mongoDocId = existingComplaint.MongoDocId;

    // --- 2. Delete from MS SQL (Primary Read Source) ---
    const msSqlRequest = await getSqlRequest(MS_SQL_DB_NAME);
    const msSqlDeleteResult = await msSqlRequest
      .input('ComplaintId', sql.Int, complaintId)
      .query(`DELETE FROM Complaints WHERE ComplaintId = @ComplaintId; SELECT @@ROWCOUNT AS RowsAffected;`);
    msSqlRowsDeleted = msSqlDeleteResult.recordset[0].RowsAffected;

    if (msSqlRowsDeleted === 0) {
      return false; // MS SQL delete failed (e.g., complaintId not found)
    }
    logger.info(`Complaint ${complaintId} deleted from MS SQL.`);

    // --- 3. Delete from MongoDB (Secondary Write) ---
    if (mongoDocId) {
      const mongoDeleteResult = await MongoComplaint.deleteOne({ _id: mongoDocId });
      if (mongoDeleteResult.deletedCount > 0) {
        logger.info(`Complaint ${mongoDocId} deleted from MongoDB.`);
      } else {
        logger.warn(`MongoDB document with _id ${mongoDocId} not found for deletion (MS SQL ID: ${complaintId}).`);
      }
    } else {
      logger.warn(`No MongoDocId found for MS SQL Complaint ${complaintId}. Skipping MongoDB deletion.`);
    }

    return msSqlRowsDeleted > 0;

  } catch (err) {
    logger.error('Error in deleteComplaint (dual-write failed):', err.message);
    // If MS SQL delete succeeded but MongoDB failed, you have an inconsistency.
    // A robust solution would involve retries or a reconciliation process.
    throw err;
  }
};

module.exports = {
  createComplaint,
  getComplaintById,
  getAllComplaints,
  updateComplaint,
  deleteComplaint
};