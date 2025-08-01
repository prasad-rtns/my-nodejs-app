// controllers/blogPostController.js
const blogPostService = require('../services/blogPostService');
const logger = require('../utils/logger');
const { createBlogPostSchema, updateBlogPostSchema } = require('../models/blogPostModel');

const createPublicBlog = async (req, res, next) => {
  try {
    // Validate request body
    const { error } = createBlogPostSchema.validate(req.body);
    if (error) {
      // If there's a file, ensure it's removed if validation fails
      if (req.file) {
        await fs.unlink(req.file.path);
        logger.warn(`Uploaded file ${req.file.path} deleted due to validation error.`);
      }
      return res.status(400).json({ message: error.details[0].message });
    }

    const newPost = await blogPostService.createPublicBlogPost(req.body, req.file);
    res.status(201).json({ message: 'Blog post submitted for review', post: newPost });
  } catch (error) {
    // If an error occurs after file upload but before DB insertion, delete the file
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
        logger.error(`Uploaded file ${req.file.path} deleted due to server error.`);
      } catch (fileErr) {
        logger.error(`Failed to delete uploaded file ${req.file.path} after error:`, fileErr.message);
      }
    }
    next(error);
  }
};

const getBlogPosts = async (req, res, next) => {
  try {
    // For public access, only 'Published' posts are returned
    // For authenticated users (e.g., admin review), they might request other statuses
    const statusFilter = req.query.status; // e.g., ?status=Draft or ?status=Published

    // If no status filter is provided for public endpoint, default to 'Published'
    let actualStatusFilter = 'Published';
    if (req.user && req.user.role === 'admin' && statusFilter) {
      // Admins can request specific statuses
      actualStatusFilter = statusFilter;
    } else if (req.user && req.user.role === 'admin' && !statusFilter) {
      // If admin and no filter, show all
      actualStatusFilter = null;
    }

    const posts = await blogPostService.getAllBlogPosts(actualStatusFilter);
    res.json(posts);
  } catch (error) {
    next(error);
  }
};

const getBlogPostById = async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    if (isNaN(postId)) {
      return res.status(400).json({ message: 'Invalid Blog Post ID' });
    }

    // Admins can view any status, public users only 'Published'
    const includeDrafts = req.user && req.user.role === 'admin';
    const post = await blogPostService.getBlogPostById(postId, includeDrafts);

    if (!post) {
      return res.status(404).json({ message: 'Blog post not found or not published' });
    }
    res.json(post);
  } catch (error) {
    next(error);
  }
};

const publishBlog = async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    if (isNaN(postId)) {
      return res.status(400).json({ message: 'Invalid Blog Post ID' });
    }
    const success = await blogPostService.publishBlogPost(postId);
    if (!success) {
      return res.status(404).json({ message: 'Blog post not found or already published' });
    }
    res.json({ message: 'Blog post published successfully' });
  } catch (error) {
    next(error);
  }
};

const rejectBlog = async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    if (isNaN(postId)) {
      return res.status(400).json({ message: 'Invalid Blog Post ID' });
    }
    const success = await blogPostService.rejectBlogPost(postId);
    if (!success) {
      return res.status(404).json({ message: 'Blog post not found or not in a suitable state for rejection' });
    }
    res.json({ message: 'Blog post rejected successfully' });
  } catch (error) {
    next(error);
  }
};

const updateBlog = async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    if (isNaN(postId)) {
      return res.status(400).json({ message: 'Invalid Blog Post ID' });
    }
    const { error } = updateBlogPostSchema.validate(req.body);
    if (error) {
      if (req.file) { // If a file was uploaded but validation failed
        await fs.unlink(req.file.path);
        logger.warn(`Uploaded file ${req.file.path} deleted due to validation error during update.`);
      }
      return res.status(400).json({ message: error.details[0].message });
    }
    if (Object.keys(req.body).length === 0 && !req.file) {
      return res.status(400).json({ message: 'Request body or file cannot be empty for update.' });
    }

    const success = await blogPostService.updateBlogPost(postId, req.body, req.file);
    if (!success) {
      return res.status(404).json({ message: 'Blog post not found or no changes applied' });
    }
    res.json({ message: 'Blog post updated successfully' });
  } catch (error) {
    if (req.file) { // If an error occurred after file upload but before DB update
      try {
        await fs.unlink(req.file.path);
        logger.error(`Uploaded file ${req.file.path} deleted due to server error during update.`);
      } catch (fileErr) {
        logger.error(`Failed to delete uploaded file ${req.file.path} after update error:`, fileErr.message);
      }
    }
    next(error);
  }
};

const deleteBlog = async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    if (isNaN(postId)) {
      return res.status(400).json({ message: 'Invalid Blog Post ID' });
    }
    const success = await blogPostService.deleteBlogPost(postId);
    if (!success) {
      return res.status(404).json({ message: 'Blog post not found' });
    }
    res.json({ message: 'Blog post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPublicBlog,
  getBlogPosts,
  getBlogPostById,
  publishBlog,
  rejectBlog,
  updateBlog,
  deleteBlog
};