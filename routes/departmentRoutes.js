const express = require('express');
const departmentController = require('../controllers/departmentController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const requestLogger = require('../middlewares/requestLogger');
const profiler = require('../middlewares/profiler');

const router = express.Router();

router.use(requestLogger);
router.use(profiler);

/**
 * @swagger
 * tags:
 *   - name: Departments
 *     description: API for managing departments
 */

/**
 * @swagger
 * /departments:
 *   post:
 *     summary: Create a new department
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Department'
 *     responses:
 *       201:
 *         description: Department created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Department created successfully
 *                 department:
 *                   $ref: '#/components/schemas/Department'
 *       400: { description: Bad request }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       409: { description: Department with this name already exists }
 *       500: { description: Internal server error }
 *   get:
 *     summary: Get all departments
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of departments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Department'
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       500: { description: Internal server error }
 */

/**
 * @swagger
 * /departments/{id}:
 *   get:
 *     summary: Get a department by ID
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Numeric ID of the department
 *     responses:
 *       200:
 *         description: Department data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Department'
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       404: { description: Department not found }
 *       500: { description: Internal server error }
 *   put:
 *     summary: Update a department by ID
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Numeric ID of the department
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Department'
 *     responses:
 *       200: { description: Department updated successfully }
 *       400: { description: Bad request }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       404: { description: Department not found }
 *       409: { description: Department with this name already exists }
 *       500: { description: Internal server error }
 *   delete:
 *     summary: Delete a department by ID
 *     tags: [Departments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Numeric ID of the department
 *     responses:
 *       200: { description: Department deleted successfully }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       404: { description: Department not found }
 *       409: { description: Cannot delete department - It has associated employees }
 *       500: { description: Internal server error }
 */

// Admin can perform all operations, user can view only
router.post('/', authenticateToken, authorizeRoles(['admin']), departmentController.createDepartment);
router.get('/', authenticateToken, authorizeRoles(['user']), departmentController.getAllDepartments);
router.get('/:id', authenticateToken, authorizeRoles(['user']), departmentController.getDepartmentById);
router.put('/:id', authenticateToken, authorizeRoles(['admin']), departmentController.updateDepartment);
router.delete('/:id', authenticateToken, authorizeRoles(['admin']), departmentController.deleteDepartment);

module.exports = router;
