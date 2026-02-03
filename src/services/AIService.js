import axios from 'axios';

const AI_BASE_URL = 'http://localhost:8888';

const AIService = {
    /**
     * Send a conversation prompt to the AI service
     * @param {string} prompt - The prompt to send
     * @param {string} sessionId - Optional session identifier
     * @param {string} userId - Optional user identifier
     * @returns {Promise<any>} - The AI response
     */
    async getAIResponse(prompt, sessionId = 'default-session', userId = 'default-user') {
        try {
            const response = await axios.post(`${AI_BASE_URL}/ai/conversation`, {
                prompt,
                sessionId,
                userId
            });
            return response.data;
        } catch (error) {
            console.error('AI Service Error:', error);
            throw error;
        }
    }
};

export default AIService;
