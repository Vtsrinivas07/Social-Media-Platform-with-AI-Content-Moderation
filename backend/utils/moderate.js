const openai = require("../config/openai");

/**
 * Moderate text content using OpenAI Moderation API
 * @param {string} text - The text content to moderate
 * @returns {Promise<Object>} - Moderation result with flagged status and categories
 */
const moderateText = async (text) => {
    try {
        const response = await openai.moderations.create({
            model: "omni-moderation-latest",
            input: text
        });

        return response.results[0];
    } catch (error) {
        console.error("Moderation API error:", error);
        // Return a safe default (NOT flagged) if moderation fails, to prevent blocking all posts if API error
        return {
            flagged: false,
            categories: { error: true },
            category_scores: { error: 1 },
            isError: true
        };
    }
};

module.exports = moderateText;
