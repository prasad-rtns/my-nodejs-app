const express = require('express');
const complaintController = require('../controllers/complaintController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const requestLogger = require('../middlewares/requestLogger');
const profiler = require('../middlewares/profiler');

const router = express.Router();

router.use(requestLogger);
router.use(profiler);
router.use(authenticateToken); // All complaint routes require authentication

/**
 * @swagger
 * tags:
 *   - name: Complaints
 *     description: API for managing complaints (dual-write to MS SQL and MongoDB, read from MS SQL)
 */

/**
 * @swagger
 * /complaints:
 *   post:
 *     summary: Create a new complaint (writes to both MS SQL and MongoDB)
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Complaint'
 *     responses:
 *       201:
 *         description: Complaint created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Complaint created successfully
 *                 complaint:
 *                   $ref: '#/components/schemas/Complaint'
 *       400: { description: Bad request }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       500: { description: Internal server error }
 *   get:
 *     summary: Get all complaints (reads only from MS SQL)
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of complaints
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Complaint'
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       500: { description: Internal server error }
 */

/**
 * @swagger
 * /complaints/{id}:
 *   get:
 *     summary: Get a complaint by ID (reads only from MS SQL)
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Numeric ID of the complaint
 *     responses:
 *       200: { description: Complaint data }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       404: { description: Complaint not found }
 *       500: { description: Internal server error }
 *   put:
 *     summary: Update a complaint by ID (writes to both MS SQL and MongoDB)
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Numeric ID of the complaint
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Complaint'
 *     responses:
 *       200: { description: Complaint updated successfully }
 *       400: { description: Bad request }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       404: { description: Complaint not found }
 *       500: { description: Internal server error }
 *   delete:
 *     summary: Delete a complaint by ID (writes to both MS SQL and MongoDB)
 *     tags: [Complaints]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Numeric ID of the complaint
 *     responses:
 *       200: { description: Complaint deleted successfully }
 *       401: { description: Authentication token required }
 *       403: { description: Insufficient permissions }
 *       404: { description: Complaint not found }
 *       500: { description: Internal server error }
 */

router.post('/', authorizeRoles(['user', 'admin']), complaintController.createComplaint);
router.get('/', authorizeRoles(['user', 'admin']), complaintController.getAllComplaints);
router.get('/:id', authorizeRoles(['user', 'admin']), complaintController.getComplaintById);
router.put('/:id', authorizeRoles(['user', 'admin']), complaintController.updateComplaint);
router.delete('/:id', authorizeRoles(['admin']), complaintController.deleteComplaint);

module.exports = router;
