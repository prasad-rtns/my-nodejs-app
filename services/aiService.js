// services/aiService.js
const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger'); // Assuming you have a logger utility

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  logger.error('GEMINI_API_KEY is not defined in environment variables.');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Function to get a response from the Gemini model
const getGeminiResponse = async (promptMessage) => {
  try {
    // --- CHANGE MODEL HERE FROM "gemini-1.5-pro" TO "gemini-pro" ---
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    // ----------------------------------------------------------------

    const chat = model.startChat({
      history: [], // You can manage chat history here if building a conversational app
      generationConfig: {
        maxOutputTokens: 200, // Limit output length
      },
    });

    logger.info(`Sending prompt to Gemini: ${promptMessage}`);
    const result = await chat.sendMessage(promptMessage);
    const response = await result.response;
    const text = response.text();
    logger.info(`Received response from Gemini: ${text}`);

    return text;
  } catch (error) {
    logger.error('Error calling Gemini API:', error.message, error.stack);
    // Re-throw a custom error to ensure consistency in your application's error handling
    throw new Error('Failed to get response from AI: ' + error.message);
  }
};

module.exports = {
  getGeminiResponse,
};
