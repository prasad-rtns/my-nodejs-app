// services/blogPostService.js
const blogPostQueries = require('../data/blogPostQueries');
const cache = require('../utils/cache');
const logger = require('../utils/logger');
const fs = require('fs').promises; // For async file operations
const path = require('path');

const CACHE_TTL = 3600; // 1 hour

const UPLOADS_DIR = path.join(__dirname, '..', 'public', 'uploads', 'blogs');

const createPublicBlogPost = async (blogPostData, file) => {
  const filePath = file ? path.join('uploads', 'blogs', file.filename) : null; // Store relative path
  const newPostId = await blogPostQueries.createBlogPost({
    ...blogPostData,
    status: 'Draft', // Always 'Draft' for public creation
    filePath: filePath
  });
  // Invalidate relevant caches
  await cache.deleteCache('blogPosts:published');
  await cache.deleteCache('blogPosts:draft');
  await cache.deleteCache('blogPosts:all');
  return { postId: newPostId, ...blogPostData, status: 'Draft', filePath };
};

const getBlogPostById = async (postId, includeDrafts = false) => {
  const cacheKey = `blogPost:${postId}`;
  let blogPost = await cache.getCache(cacheKey);

  if (blogPost) {
    logger.info(`Blog Post ${postId} found in cache.`);
    // If requesting public view, ensure it's published
    if (!includeDrafts && blogPost.Status !== 'Published') {
      return null;
    }
    return blogPost;
  }

  blogPost = await blogPostQueries.getBlogPostById(postId);
  if (blogPost) {
    // If requesting public view, and it's not published, return null
    if (!includeDrafts && blogPost.Status !== 'Published') {
      return null;
    }
    await cache.setCache(cacheKey, blogPost, CACHE_TTL);
  }
  return blogPost;
};

const getAllBlogPosts = async (statusFilter = null) => {
  const cacheKey = statusFilter ? `blogPosts:${statusFilter.toLowerCase()}` : 'blogPosts:all';
  let blogPosts = await cache.getCache(cacheKey);

  if (blogPosts) {
    logger.info(`Blog Posts (filter: ${statusFilter || 'all'}) found in cache.`);
    return blogPosts;
  }

  blogPosts = await blogPostQueries.getAllBlogPosts(statusFilter);
  if (blogPosts && blogPosts.length > 0) {
    await cache.setCache(cacheKey, blogPosts, CACHE_TTL);
  }
  return blogPosts;
};

const publishBlogPost = async (postId) => {
  const success = await blogPostQueries.updateBlogPostStatus(postId, 'Published');
  if (success) {
    await cache.deleteCache(`blogPost:${postId}`);
    await cache.deleteCache('blogPosts:published');
    await cache.deleteCache('blogPosts:draft'); // Invalidate draft cache as it's no longer a draft
    await cache.deleteCache('blogPosts:all');
  }
  return success;
};

const rejectBlogPost = async (postId) => {
  const success = await blogPostQueries.updateBlogPostStatus(postId, 'Rejected');
  if (success) {
    await cache.deleteCache(`blogPost:${postId}`);
    await cache.deleteCache('blogPosts:published');
    await cache.deleteCache('blogPosts:draft'); // Invalidate draft cache as it's now rejected
    await cache.deleteCache('blogPosts:all');
  }
  return success;
};

const updateBlogPost = async (postId, blogPostData, file = null) => {
  // If a new file is uploaded, update the filePath
  if (file) {
    const newFilePath = path.join('uploads', 'blogs', file.filename);
    // Optionally, delete the old file if it exists and is different
    const oldPost = await blogPostQueries.getBlogPostById(postId);
    if (oldPost && oldPost.FilePath && oldPost.FilePath !== newFilePath) {
      try {
        await fs.unlink(path.join(UPLOADS_DIR, path.basename(oldPost.FilePath)));
        logger.info(`Old blog post file deleted: ${oldPost.FilePath}`);
      } catch (err) {
        logger.warn(`Could not delete old blog post file ${oldPost.FilePath}:`, err.message);
      }
    }
    blogPostData.filePath = newFilePath;
  } else if (blogPostData.filePath === null) {
      // If client explicitly sends filePath: null, remove it
      blogPostData.filePath = null;
  }

  const success = await blogPostQueries.updateBlogPost(postId, blogPostData);
  if (success) {
    await cache.deleteCache(`blogPost:${postId}`);
    await cache.deleteCache('blogPosts:published');
    await cache.deleteCache('blogPosts:draft');
    await cache.deleteCache('blogPosts:rejected');
    await cache.deleteCache('blogPosts:all');
  }
  return success;
};

const deleteBlogPost = async (postId) => {
  const blogPost = await blogPostQueries.getBlogPostById(postId);
  const success = await blogPostQueries.deleteBlogPost(postId);
  if (success) {
    // Delete associated file if it exists
    if (blogPost && blogPost.FilePath) {
      try {
        await fs.unlink(path.join(UPLOADS_DIR, path.basename(blogPost.FilePath)));
        logger.info(`Blog post file deleted: ${blogPost.FilePath}`);
      } catch (err) {
        logger.warn(`Could not delete blog post file ${blogPost.FilePath}:`, err.message);
      }
    }
    await cache.deleteCache(`blogPost:${postId}`);
    await cache.deleteCache('blogPosts:published');
    await cache.deleteCache('blogPosts:draft');
    await cache.deleteCache('blogPosts:rejected');
    await cache.deleteCache('blogPosts:all');
  }
  return success;
};

module.exports = {
  createPublicBlogPost,
  getBlogPostById,
  getAllBlogPosts,
  publishBlogPost,
  rejectBlogPost,
  updateBlogPost,
  deleteBlogPost
};