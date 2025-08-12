// controllers/aiController.js
const aiService = require('../services/aiService');
const { getOpenAIResponse } = require("../services/openAIService"); // Assuming openAIService exists and is correct
const logger = require('../utils/logger');
const Joi = require('joi');

// Joi schema for validating the prompt request body
const promptSchema = Joi.object({
  message: Joi.string().min(1).required(), // Prompt message must be a non-empty string
  // --- ADD THE 'provider' FIELD HERE ---
  provider: Joi.string().valid('gemini', 'openai').optional() // 'provider' can be 'gemini' or 'openai', and is optional
});

const getAIResponse = async (req, res, next) => {
  try {
    // Validate the request body
    const { error } = promptSchema.validate(req.body);
    if (error) {
      logger.warn('Validation error for AI prompt:', error.details[0].message);
      return res.status(400).json({ message: error.details[0].message });
    }

    // Now, 'provider' will be present in req.body if sent by the client
    const { message, provider } = req.body;

    // This check for !message is redundant because Joi already handles `required()`
    // if (!message) {
    //     return res.status(400).json({ status: "error", message: "Message is required" });
    // }

    logger.info(`AI Controller received prompt: "${message}"${provider ? ` for provider: ${provider}` : ''}`);
    let aiResponse;

    // You must ensure that getGeminiResponse is properly imported or available if it's not from aiService
    // Assuming getGeminiResponse is part of aiService:
    if (provider === "openai") {
      aiResponse = await getOpenAIResponse(message, "gpt-4o-mini");
    } else {
      // If provider is not "openai" or is undefined/null, default to aiService.getGeminiResponse
      aiResponse = await aiService.getGeminiResponse(message);
    }

    res.status(200).json({ response: aiResponse });
  } catch (error) {
    logger.error('Error in AI Controller:', error.message, error.stack);
    next(error); // Pass error to global error handler
  }
};

module.exports = {
  getAIResponse,
};
