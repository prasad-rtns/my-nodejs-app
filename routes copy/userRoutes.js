// routes/userRoutes.js
const express = require('express');
const userController = require('../controllers/userController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const requestLogger = require('../middlewares/requestLogger');
const profiler = require('../middlewares/profiler');

const router = express.Router();

router.use(requestLogger);
router.use(profiler);

/**
 * @swagger
 * /users/register:
 * post:
 * summary: Register a new user
 * tags: [Users]
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * $ref: '#/components/schemas/UserRegister'
 * responses:
 * 201:
 * description: User registered successfully
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * message:
 * type: string
 * example: User registered successfully
 * user:
 * type: object
 * properties:
 * id: { type: 'integer', example: 1 }
 * username: { type: 'string', example: 'testuser' }
 * email: { type: 'string', example: 'test@example.com' }
 * role: { type: 'string', example: 'user' }
 * 400:
 * description: Bad request (e.g., validation error)
 * 500:
 * description: Internal server error
 */
router.post('/register', userController.registerUser);

/**
 * @swagger
 * /users/login:
 * post:
 * summary: Log in a user and get a JWT token
 * tags: [Users]
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * $ref: '#/components/schemas/UserLogin'
 * responses:
 * 200:
 * description: Login successful
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * message:
 * type: string
 * example: Login successful
 * token:
 * type: string
 * example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * user:
 * type: object
 * properties:
 * id: { type: 'integer', example: 1 }
 * username: { type: 'string', example: 'testuser' }
 * email: { type: 'string', example: 'test@example.com' }
 * role: { type: 'string', example: 'user' }
 * 401:
 * description: Invalid credentials
 * 400:
 * description: Bad request (e.g., validation error)
 * 500:
 * description: Internal server error
 */
router.post('/login', userController.loginUser);

/**
 * @swagger
 * /users/{id}:
 * get:
 * summary: Get user by ID
 * tags: [Users]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the user to retrieve
 * responses:
 * 200:
 * description: User data
 * content:
 * application/json:
 * schema:
 * $ref: '#/components/schemas/UserRegister' # Reusing schema, adjust if needed
 * 401:
 * description: Authentication token required
 * 403:
 * description: Invalid or expired token / Insufficient permissions
 * 404:
 * description: User not found
 * 500:
 * description: Internal server error
 */
//router.get('/:id', authenticateToken, authorizeRoles(['admin', 'user']), userController.getUser);
router.get('/:id', authenticateToken, authorizeRoles(['user']), userController.getUser);
/**
 * @swagger
 * /users/analytics:
 *   get:
 *     summary: Get analytics report by date
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         required: true
 *         description: Date for the analytics report (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Analytics report data
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   dailyActiveUsers:
 *                     type: integer
 *                     example: 100
 *                   newRegistrations:
 *                     type: integer
 *                     example: 10
 *       400:
 *         description: Bad request (e.g., missing date parameter)
 *       401:
 *         description: Authentication token required
 *       403:
 *         description: Invalid or expired token / Insufficient permissions
 *       500:
 *         description: Internal server error
 */
//router.get('/analytics', authenticateToken, authorizeRoles(['admin']), userController.getAnalytics);
router.get('/analytics', authenticateToken, authorizeRoles(['admin']), userController.getAnalytics);

// New Logout API endpoint
router.post('/logout', authenticateToken, userController.logout); // <-- NEW

module.exports = router;