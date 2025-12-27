import axios from 'axios';

const API_URL = 'http://localhost:5000/api/assistants';

export const assistantsAPI = {
    getAll: async () => {
        try {
            const response = await axios.get(API_URL);
            return response.data;
        } catch (error) {
            console.error("Error fetching assistants:", error);
            throw error;
        }
    }
};
