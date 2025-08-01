// routes/blogPostRoutes.js
const express = require('express');
const blogPostController = require('../controllers/blogPostController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const requestLogger = require('../middlewares/requestLogger');
const profiler = require('../middlewares/profiler');
const upload = require('../utils/upload'); // Import multer upload middleware

const router = express.Router();

// Apply common middlewares for all blog routes
router.use(requestLogger);
router.use(profiler);

/**
 * @swagger
 * tags:
 * name: Blog Posts
 * description: API for managing blog posts (public creation, admin review/publish)
 */

/**
 * @swagger
 * /blogs/public:
 * post:
 * summary: Create a new blog post draft (public access with file upload)
 * tags: [Blog Posts]
 * requestBody:
 * required: true
 * content:
 * multipart/form-data:
 * schema:
 * type: object
 * required:
 * - title
 * - authorName
 * properties:
 * title:
 * type: string
 * example: My First Blog Post
 * content:
 * type: string
 * example: This is the amazing content of my first blog post.
 * authorName:
 * type: string
 * example: Anonymous Contributor
 * blogImage:
 * type: string
 * format: binary
 * description: Optional image file for the blog post (max 5MB, image types only)
 * responses:
 * 201:
 * description: Blog post submitted for review
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * message: { type: 'string', example: 'Blog post submitted for review' }
 * post:
 * $ref: '#/components/schemas/BlogPost'
 * 400:
 * description: Bad request (validation error or file upload error)
 * 500:
 * description: Internal server error
 */
router.post('/public', upload.single('blogImage'), blogPostController.createPublicBlog);

/**
 * @swagger
 * /blogs:
 * get:
 * summary: Get all blog posts (publicly visible are 'Published' by default; admins can filter)
 * tags: [Blog Posts]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: query
 * name: status
 * schema:
 * type: string
 * enum: [Draft, Published, Rejected]
 * description: Filter blog posts by status (only for authenticated admins)
 * responses:
 * 200:
 * description: A list of blog posts
 * content:
 * application/json:
 * schema:
 * type: array
 * items:
 * $ref: '#/components/schemas/BlogPost'
 * 401:
 * description: Authentication token required (if filtering by status)
 * 403:
 * description: Insufficient permissions (if trying to filter by status without admin role)
 * 500:
 * description: Internal server error
 */
router.get('/', authenticateToken, blogPostController.getBlogPosts); // Authenticated for filtering, public for Published

/**
 * @swagger
 * /blogs/{id}:
 * get:
 * summary: Get a blog post by ID
 * tags: [Blog Posts]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the blog post to retrieve
 * responses:
 * 200:
 * description: Blog post data
 * content:
 * application/json:
 * schema:
 * $ref: '#/components/schemas/BlogPost'
 * 401:
 * description: Authentication token required (if trying to access non-published post)
 * 403:
 * description: Insufficient permissions (if trying to access non-published post without admin role)
 * 404:
 * description: Blog post not found or not published
 * 500:
 * description: Internal server error
 * put:
 * summary: Update a blog post by ID (Admin only)
 * tags: [Blog Posts]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the blog post to update
 * requestBody:
 * required: true
 * content:
 * multipart/form-data:
 * schema:
 * type: object
 * properties:
 * title: { type: 'string', example: 'Updated Blog Title' }
 * content: { type: 'string', example: 'New updated content.' }
 * authorName: { type: 'string', example: 'Updated Author' }
 * status: { type: 'string', enum: [Draft, Published, Rejected], example: 'Published' }
 * blogImage:
 * type: string
 * format: binary
 * description: Optional new image file for the blog post (max 5MB, image types only). Uploading a new file will replace the old one.
 * responses:
 * 200:
 * description: Blog post updated successfully
 * 400:
 * description: Bad request (validation error or file upload error)
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Blog post not found
 * 500:
 * description: Internal server error
 * delete:
 * summary: Delete a blog post by ID (Admin only)
 * tags: [Blog Posts]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the blog post to delete
 * responses:
 * 200:
 * description: Blog post deleted successfully
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Blog post not found
 * 500:
 * description: Internal server error
 */
router.get('/:id', authenticateToken, blogPostController.getBlogPostById); // Authenticated for non-published, public for published
router.put('/:id', authenticateToken, authorizeRoles(['admin']), upload.single('blogImage'), blogPostController.updateBlog);
router.delete('/:id', authenticateToken, authorizeRoles(['admin']), blogPostController.deleteBlog);

/**
 * @swagger
 * /blogs/{id}/publish:
 * put:
 * summary: Publish a blog post (Admin only)
 * tags: [Blog Posts]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the blog post to publish
 * responses:
 * 200:
 * description: Blog post published successfully
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Blog post not found or already published
 * 500:
 * description: Internal server error
 */
router.put('/:id/publish', authenticateToken, authorizeRoles(['admin']), blogPostController.publishBlog);

/**
 * @swagger
 * /blogs/{id}/reject:
 * put:
 * summary: Reject a blog post (Admin only)
 * tags: [Blog Posts]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the blog post to reject
 * responses:
 * 200:
 * description: Blog post rejected successfully
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Blog post not found or not in a suitable state for rejection
 * 500:
 * description: Internal server error
 */
router.put('/:id/reject', authenticateToken, authorizeRoles(['admin']), blogPostController.rejectBlog);


module.exports = router;