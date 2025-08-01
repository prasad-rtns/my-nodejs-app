// routes/taskRoutes.js (with JSDoc comments)
const express = require('express');
const taskController = require('../controllers/taskController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const requestLogger = require('../middlewares/requestLogger');
const profiler = require('../middlewares/profiler');

const router = express.Router();

router.use(requestLogger);
router.use(profiler);

/**
 * @swagger
 * /tasks:
 * post:
 * summary: Create a new task
 * tags: [Tasks]
 * security:
 * - bearerAuth: []
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * $ref: '#/components/schemas/Task'
 * responses:
 * 201:
 * description: Task created successfully
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * message: { type: 'string', example: 'Task created successfully' }
 * task:
 * $ref: '#/components/schemas/Task'
 * 400:
 * description: Bad request (validation error)
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 500:
 * description: Internal server error
 * get:
 * summary: Get all tasks
 * tags: [Tasks]
 * security:
 * - bearerAuth: []
 * responses:
 * 200:
 * description: A list of tasks
 * content:
 * application/json:
 * schema:
 * type: array
 * items:
 * $ref: '#/components/schemas/Task'
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 500:
 * description: Internal server error
 * /tasks/{id}:
 * get:
 * summary: Get a task by ID
 * tags: [Tasks]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the task to retrieve
 * responses:
 * 200:
 * description: Task data
 * content:
 * application/json:
 * schema:
 * $ref: '#/components/schemas/Task'
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Task not found
 * 500:
 * description: Internal server error
 * put:
 * summary: Update a task by ID
 * tags: [Tasks]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the task to update
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * $ref: '#/components/schemas/Task'
 * responses:
 * 200:
 * description: Task updated successfully
 * 400:
 * description: Bad request (validation error)
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Task not found
 * 500:
 * description: Internal server error
 * delete:
 * summary: Delete a task by ID
 * tags: [Tasks]
 * security:
 * - bearerAuth: []
 * parameters:
 * - in: path
 * name: id
 * schema:
 * type: integer
 * required: true
 * description: Numeric ID of the task to delete
 * responses:
 * 200:
 * description: Task deleted successfully
 * 401:
 * description: Authentication token required
 * 403:
 * description: Insufficient permissions
 * 404:
 * description: Task not found
 * 500:
 * description: Internal server error
 */
router.post('/', authenticateToken, authorizeRoles(['admin']), taskController.createTask);
router.get('/', authenticateToken, authorizeRoles(['user']), taskController.getAllTasks);
router.get('/:id', authenticateToken, authorizeRoles(['user']), taskController.getTaskById);
router.put('/:id', authenticateToken, authorizeRoles(['admin']), taskController.updateTask);
router.delete('/:id', authenticateToken, authorizeRoles(['admin']), taskController.deleteTask);

module.exports = router;