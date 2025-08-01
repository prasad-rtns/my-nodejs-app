// data/blogPostQueries.js
const { getSqlRequest, sql } = require('./dbConnections');
const logger = require('../utils/logger');

const DB_NAME = 'mainDb'; // Blog posts will be in the main database

const createBlogPost = async (blogPostData) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    const result = await request
      .input('Title', sql.NVarChar(255), blogPostData.title)
      .input('Content', sql.NVarChar(sql.MAX), blogPostData.content)
      .input('AuthorName', sql.NVarChar(100), blogPostData.authorName)
      .input('Status', sql.NVarChar(50), blogPostData.status || 'Draft') // Default to Draft
      .input('FilePath', sql.NVarChar(255), blogPostData.filePath || null)
      .query(`
        INSERT INTO BlogPosts (Title, Content, AuthorName, Status, FilePath)
        VALUES (@Title, @Content, @AuthorName, @Status, @FilePath);
        SELECT SCOPE_IDENTITY() AS PostId;
      `);
    return result.recordset[0].PostId;
  } catch (err) {
    logger.error(`Error in createBlogPost on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const getBlogPostById = async (postId) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    const result = await request
      .input('PostId', sql.Int, postId)
      .query(`SELECT PostId, Title, Content, AuthorName, Status, FilePath, CreatedAt, PublishedAt, UpdatedAt FROM BlogPosts WHERE PostId = @PostId`);
    return result.recordset[0];
  } catch (err) {
    logger.error(`Error in getBlogPostById on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const getAllBlogPosts = async (statusFilter = null) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    let query = `SELECT PostId, Title, Content, AuthorName, Status, FilePath, CreatedAt, PublishedAt, UpdatedAt FROM BlogPosts`;
    if (statusFilter) {
      query += ` WHERE Status = @StatusFilter`;
      request.input('StatusFilter', sql.NVarChar(50), statusFilter);
    }
    query += ` ORDER BY CreatedAt DESC`;
    const result = await request.query(query);
    return result.recordset;
  } catch (err) {
    logger.error(`Error in getAllBlogPosts on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const updateBlogPost = async (postId, blogPostData) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    let updateFields = [];
    if (blogPostData.title !== undefined) updateFields.push('Title = @Title');
    if (blogPostData.content !== undefined) updateFields.push('Content = @Content');
    if (blogPostData.authorName !== undefined) updateFields.push('AuthorName = @AuthorName');
    if (blogPostData.status !== undefined) updateFields.push('Status = @Status');
    if (blogPostData.filePath !== undefined) updateFields.push('FilePath = @FilePath');
    updateFields.push('UpdatedAt = GETDATE()'); // Always update UpdatedAt

    if (updateFields.length === 0) {
      return false; // No fields to update
    }

    const query = `
      UPDATE BlogPosts
      SET ${updateFields.join(', ')}
      WHERE PostId = @PostId;
      SELECT @@ROWCOUNT AS RowsAffected;
    `;

    request.input('PostId', sql.Int, postId);
    if (blogPostData.title !== undefined) request.input('Title', sql.NVarChar(255), blogPostData.title);
    if (blogPostData.content !== undefined) request.input('Content', sql.NVarChar(sql.MAX), blogPostData.content);
    if (blogPostData.authorName !== undefined) request.input('AuthorName', sql.NVarChar(100), blogPostData.authorName);
    if (blogPostData.status !== undefined) request.input('Status', sql.NVarChar(50), blogPostData.status);
    if (blogPostData.filePath !== undefined) request.input('FilePath', sql.NVarChar(255), blogPostData.filePath);

    const result = await request.query(query);
    return result.recordset[0].RowsAffected > 0;
  } catch (err) {
    logger.error(`Error in updateBlogPost on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const updateBlogPostStatus = async (postId, newStatus) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    let query = `
      UPDATE BlogPosts
      SET Status = @NewStatus, UpdatedAt = GETDATE()
    `;
    if (newStatus === 'Published') {
      query += `, PublishedAt = GETDATE()`;
    } else {
      query += `, PublishedAt = NULL`; // Clear PublishedAt if status is not 'Published'
    }
    query += ` WHERE PostId = @PostId; SELECT @@ROWCOUNT AS RowsAffected;`;

    request.input('PostId', sql.Int, postId);
    request.input('NewStatus', sql.NVarChar(50), newStatus);

    const result = await request.query(query);
    return result.recordset[0].RowsAffected > 0;
  } catch (err) {
    logger.error(`Error in updateBlogPostStatus on '${DB_NAME}':`, err.message);
    throw err;
  }
};

const deleteBlogPost = async (postId) => {
  try {
    const request = await getSqlRequest(DB_NAME);
    const result = await request
      .input('PostId', sql.Int, postId)
      .query(`DELETE FROM BlogPosts WHERE PostId = @PostId; SELECT @@ROWCOUNT AS RowsAffected;`);
    return result.recordset[0].RowsAffected > 0;
  } catch (err) {
    logger.error(`Error in deleteBlogPost on '${DB_NAME}':`, err.message);
    throw err;
  }
};

module.exports = {
  createBlogPost,
  getBlogPostById,
  getAllBlogPosts,
  updateBlogPost,
  updateBlogPostStatus,
  deleteBlogPost
};