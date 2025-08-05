
const express = require('express');
const candidateInterviewController = require('../controllers/candidateInterviewController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const requestLogger = require('../middlewares/requestLogger');
const profiler = require('../middlewares/profiler');

const router = express.Router();

router.use(requestLogger);
router.use(profiler);
router.use(authenticateToken);

/**
 * @swagger
 * tags:
 *   - name: Candidate Interviews
 *     description: API for managing candidate interviews (MongoDB only)
 */

/**
 * @swagger
 * /interviews:
 *   post:
 *     summary: Create a new candidate interview
 *     tags: [Candidate Interviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CandidateInterview'
 *     responses:
 *       201:
 *         description: Interview created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Interview created successfully
 *                 interview:
 *                   $ref: '#/components/schemas/CandidateInterview'
 *       400:
 *         description: Bad request (validation error)
 *       401:
 *         description: Authentication token required
 *       403:
 *         description: Insufficient permissions
 *       500:
 *         description: Internal server error
 *   get:
 *     summary: Get all candidate interviews
 *     tags: [Candidate Interviews]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of candidate interviews
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/CandidateInterview'
 *       401:
 *         description: Authentication token required
 *       403:
 *         description: Insufficient permissions
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /interviews/{id}:
 *   get:
 *     summary: Get a candidate interview by ID
 *     tags: [Candidate Interviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: MongoDB ObjectId of the interview to retrieve
 *     responses:
 *       200:
 *         description: Candidate interview data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CandidateInterview'
 *       400:
 *         description: Invalid ID format
 *       401:
 *         description: Authentication token required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Interview not found
 *       500:
 *         description: Internal server error
 *   put:
 *     summary: Update a candidate interview by ID
 *     tags: [Candidate Interviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: MongoDB ObjectId of the interview to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CandidateInterview'
 *     responses:
 *       200:
 *         description: Interview updated successfully
 *       400:
 *         description: Bad request (validation error or invalid ID format)
 *       401:
 *         description: Authentication token required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Interview not found
 *       500:
 *         description: Internal server error
 *   delete:
 *     summary: Delete a candidate interview by ID
 *     tags: [Candidate Interviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: MongoDB ObjectId of the interview to delete
 *     responses:
 *       200:
 *         description: Interview deleted successfully
 *       400:
 *         description: Invalid ID format
 *       401:
 *         description: Authentication token required
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Interview not found
 *       500:
 *         description: Internal server error
 */

router.post('/', authorizeRoles(['admin']), candidateInterviewController.createInterview);
router.get('/', authorizeRoles(['user', 'admin']), candidateInterviewController.getAllInterviews);
router.get('/:id', authorizeRoles(['user', 'admin']), candidateInterviewController.getInterviewById);
router.put('/:id', authorizeRoles(['admin']), candidateInterviewController.updateInterview);
router.delete('/:id', authorizeRoles(['admin']), candidateInterviewController.deleteInterview);

module.exports = router;
