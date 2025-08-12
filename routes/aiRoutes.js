// routes/aiRoutes.js
const express = require('express');
const aiController = require('../controllers/aiController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: AI
 *     description: API interaction endpoints for AI services.
 */

/**
 * @swagger
 * /api/ai/prompt:
 *   post:
 *     summary: Get a response from the AI model based on a prompt
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *                 description: The prompt message to send to the AI
 *                 example: "How to save water consumption from Muscat, Oman and reduce the water bill?"
 *               provider:
 *                 type: string
 *                 enum: [gemini, openai]
 *                 description: Which AI provider to use
 *                 example: openai
 *     responses:
 *       200:
 *         description: Successful AI response
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 response:
 *                   type: string
 *                   description: The AI's generated response
 *                   example: "To save water in Muscat, Oman and reduce your bill, focus on efficient irrigation, fix leaks, and consider greywater recycling."
 *       400:
 *         description: Invalid input or missing prompt message
 *       401:
 *         description: Authentication token required
 *       403:
 *         description: Invalid or expired token
 *       500:
 *         description: Internal server error
 */
router.post('/prompt', authenticateToken, aiController.getAIResponse);

module.exports = router;
