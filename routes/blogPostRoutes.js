// routes/blogPostRoutes.js
const express = require('express');
const blogPostController = require('../controllers/blogPostController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const requestLogger = require('../middlewares/requestLogger');
const profiler = require('../middlewares/profiler');
const upload = require('../utils/upload'); // Multer middleware

const router = express.Router();

router.use(requestLogger);
router.use(profiler);

/**
 * @swagger
 * tags:
 *   - name: Blog Posts
 *     description: APIs to manage blog posts
 */

/**
 * @swagger
 * /blogs/public:
 *   post:
 *     summary: Submit a blog post draft (public access)
 *     tags: [Blog Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - authorName
 *             properties:
 *               title:
 *                 type: string
 *                 example: My Blog Title
 *               content:
 *                 type: string
 *                 example: Blog content goes here...
 *               authorName:
 *                 type: string
 *                 example: Guest Author
 *               blogImage:
 *                 type: string
 *                 format: binary
 *                 description: Optional image file
 *     responses:
 *       201:
 *         description: Blog post submitted
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 */
//router.post('/public', upload.single('blogImage'), blogPostController.createPublicBlog);

/**
 * @swagger
 * /blogs:
 *   get:
 *     summary: Get blog posts (Admins can filter by status)
 *     tags: [Blog Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Draft, Published, Rejected]
 *         description: Filter blogs by status
 *     responses:
 *       200:
 *         description: List of blog posts
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Server error
 */
router.get('/', authenticateToken, blogPostController.getBlogPosts);

/**
 * @swagger
 * /blogs/{id}:
 *   get:
 *     summary: Get blog post by ID
 *     tags: [Blog Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Blog post ID
 *     responses:
 *       200:
 *         description: Blog found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 *       500:
 *         description: Server error
 *   put:
 *     summary: Update blog post (Admin only)
 *     tags: [Blog Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Blog post ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               authorName:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [Draft, Published, Rejected]
 *               blogImage:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Blog updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 *       500:
 *         description: Server error
 *   delete:
 *     summary: Delete blog post (Admin only)
 *     tags: [Blog Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Blog post ID
 *     responses:
 *       200:
 *         description: Deleted
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 *       500:
 *         description: Server error
 */
router.get('/:id', authenticateToken, blogPostController.getBlogPostById);
//router.put('/:id', authenticateToken, authorizeRoles(['admin']), upload.single('blogImage'), blogPostController.updateBlog);
router.delete('/:id', authenticateToken, authorizeRoles(['admin']), blogPostController.deleteBlog);

/**
 * @swagger
 * /blogs/{id}/publish:
 *   put:
 *     summary: Publish blog post (Admin only)
 *     tags: [Blog Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: Blog post ID
 *     responses:
 *       200:
 *         description: Published
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 *       500:
 *         description: Server error
 */
router.put('/:id/publish', authenticateToken, authorizeRoles(['admin']), blogPostController.publishBlog);

/**
 * @swagger
 * /blogs/{id}/reject:
 *   put:
 *     summary: Reject blog post (Admin only)
 *     tags: [Blog Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: Blog post ID
 *     responses:
 *       200:
 *         description: Rejected
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 *       500:
 *         description: Server error
 */
router.put('/:id/reject', authenticateToken, authorizeRoles(['admin']), blogPostController.rejectBlog);

module.exports = router;