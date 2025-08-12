const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Send a prompt to OpenAI's GPT model and get a response
 * @param {string} prompt - User input or question
 * @param {string} model - OpenAI model name (default: gpt-4o-mini)
 */
async function getOpenAIResponse(prompt, model = "gpt-4o-mini") {
  try {
    const response = await openai.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7, // Adjust creativity
      max_tokens: 500
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error("OpenAI API Error:", error);
    throw new Error(`Failed to get response from OpenAI: ${error.message}`);
  }
}

module.exports = { getOpenAIResponse };
