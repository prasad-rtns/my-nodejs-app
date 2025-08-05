const express = require('express');
const employeeController = require('../controllers/employeeController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const requestLogger = require('../middlewares/requestLogger');
const profiler = require('../middlewares/profiler');

const router = express.Router();

router.use(requestLogger);
router.use(profiler);
router.use(authenticateToken); // Apply to all routes

/**
 * @swagger
 * tags:
 *   - name: Employees
 *     description: API for managing employees (MS SQL via stored procedures)
 */

/**
 * @swagger
 * /employees:
 *   post:
 *     summary: Create a new employee
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Employee'
 *     responses:
 *       201:
 *         description: Employee created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string, example: 'Employee created successfully' }
 *                 employee: { $ref: '#/components/schemas/Employee' }
 *       400: { description: Bad request }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       500: { description: Internal server error }
 *   get:
 *     summary: Get all employees
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of employees
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Employee'
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       500: { description: Internal server error }
 */

/**
 * @swagger
 * /employees/{id}:
 *   get:
 *     summary: Get an employee by ID
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Numeric ID of the employee
 *     responses:
 *       200:
 *         description: Employee data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Employee'
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       404: { description: Employee not found }
 *       500: { description: Internal server error }
 *   put:
 *     summary: Update an employee by ID
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Numeric ID of the employee
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Employee'
 *     responses:
 *       200: { description: Employee updated successfully }
 *       400: { description: Bad request }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       404: { description: Employee not found }
 *       500: { description: Internal server error }
 *   delete:
 *     summary: Delete an employee by ID
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Numeric ID of the employee
 *     responses:
 *       200: { description: Employee deleted successfully }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       404: { description: Employee not found }
 *       500: { description: Internal server error }
 */

// Admin can perform all operations, user can view only
router.post('/', authorizeRoles(['admin']), employeeController.createEmployee);
router.get('/', authorizeRoles(['user']), employeeController.getAllEmployees);
router.get('/:id', authorizeRoles(['user']), employeeController.getEmployeeById);
router.put('/:id', authorizeRoles(['admin']), employeeController.updateEmployee);
router.delete('/:id', authorizeRoles(['admin']), employeeController.deleteEmployee);

module.exports = router;
