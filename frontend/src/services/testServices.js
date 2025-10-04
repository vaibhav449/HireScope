import api from './test';

export const testService = {
    // Resume upload and parsing
    uploadResume: async (file) => {
    try {
        console.log("backend called for upload:", file);
        const formData = new FormData();
        formData.append('resume', file);
        
        // Make API call
        const response = await api.post('/test/upload-resume', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        // Return the data property of the axios response
        return response.data;  // ✅ This contains {success, message, data}
    } catch (error) {
        console.error("Upload error:", error);
        throw error;
    }
},

    // Complete profile after resume parsing
    completeProfile: async (profileData) => {
        try {
            const response = await api.post('/test/complete-profile', {
                extractedData: profileData.extractedData,
                additionalData: profileData.additionalData
            });
            console.log("complete profile response", response.data);
           return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to complete profile',
                error: error.response?.data
            };
        }
    },

    // Start interview session
    startInterview: async (interviewData) => {
        try {
            const response = await api.post('/test/start-interview', {
                profile: interviewData.profile,
                jobRole: interviewData.jobRole || 'General',
                difficulty: interviewData.difficulty || 'medium'
            });

           return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to start interview',
                error: error.response?.data
            };
        }
    },

    // Submit answer for current question
    submitAnswer: async (answerData) => {   
        try {
            const response = await api.post('/test/submit-answer', {
                sessionId: answerData.sessionId,
                answer: answerData.answer,
                questionStartTime: answerData.questionStartTime,
                timeLimit: answerData.timeLimit,
            });

            return response.data;
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to submit answer',
                error: error.response?.data
            };
        }
    },

    // Get next question
    getNextQuestion: async (sessionId) => {
        try {
            const response = await api.get(`/next-question/${sessionId}`);
            
            return {
                success: true,
                data: response.data,
                message: 'Question retrieved successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to get next question',
                error: error.response?.data
            };
        }
    },

    // End interview session
    endInterview: async (sessionData) => {
        try {
            const response = await api.post('/end-interview', {
                sessionId: sessionData.sessionId,
                reason: sessionData.reason || 'user_ended'
            });
            
            return {
                success: true,
                data: response.data,
                message: 'Interview ended successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to end interview',
                error: error.response?.data
            };
        }
    },

    // Get interview results
    getInterviewResults: async (sessionId) => {
        try {
            const response = await api.get(`/interview-results/${sessionId}`);
            
            return {
                success: true,
                data: response.data,
                message: 'Results retrieved successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to get interview results',
                error: error.response?.data
            };
        }
    },

    // Get interview session status
    getSessionStatus: async (sessionId) => {
        try {
            const response = await api.get(`/session-status/${sessionId}`);
            
            return {
                success: true,
                data: response.data,
                message: 'Session status retrieved successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to get session status',
                error: error.response?.data
            };
        }
    },

    // Resume interview session (if interrupted)
    resumeInterview: async (sessionId) => {
        try {
            const response = await api.post('/resume-interview', {
                sessionId: sessionId
            });
            
            return {
                success: true,
                data: response.data,
                message: 'Interview resumed successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to resume interview',
                error: error.response?.data
            };
        }
    },

    // Get all user interview sessions
    getUserSessions: async () => {
        try {
            const response = await api.get('/user-sessions');
            
            return {
                success: true,
                data: response.data,
                message: 'Sessions retrieved successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to get user sessions',
                error: error.response?.data
            };
        }
    },

    // Update user profile
    updateProfile: async (profileData) => {
        try {
            const response = await api.put('/update-profile', profileData);
            
            return {
                success: true,
                data: response.data,
                message: 'Profile updated successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to update profile',
                error: error.response?.data
            };
        }
    },

    // Save interview draft (for auto-save functionality)
    saveDraft: async (draftData) => {
        try {
            const response = await api.post('/save-draft', {
                sessionId: draftData.sessionId,
                currentAnswer: draftData.currentAnswer,
                questionNumber: draftData.questionNumber,
                timestamp: new Date().toISOString()
            });
            
            return {
                success: true,
                data: response.data,
                message: 'Draft saved successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to save draft',
                error: error.response?.data
            };
        }
    },

    // Get draft for session
    getDraft: async (sessionId) => {
        try {
            const response = await api.get(`/get-draft/${sessionId}`);
            
            return {
                success: true,
                data: response.data,
                message: 'Draft retrieved successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to get draft',
                error: error.response?.data
            };
        }
    },

    // Submit feedback for interview experience
    submitFeedback: async (feedbackData) => {
        try {
            const response = await api.post('/submit-feedback', {
                sessionId: feedbackData.sessionId,
                rating: feedbackData.rating,
                comments: feedbackData.comments,
                suggestions: feedbackData.suggestions
            });
            
            return {
                success: true,
                data: response.data,
                message: 'Feedback submitted successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to submit feedback',
                error: error.response?.data
            };
        }
    },

    // Get question categories/types
    getQuestionCategories: async () => {
        try {
            const response = await api.get('/question-categories');
            
            return {
                success: true,
                data: response.data,
                message: 'Categories retrieved successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to get question categories',
                error: error.response?.data
            };
        }
    },

    // Validate session before operations
    validateSession: async (sessionId) => {
        try {
            const response = await api.get(`/validate-session/${sessionId}`);
            
            return {
                success: true,
                data: response.data,
                message: 'Session validated successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Session validation failed',
                error: error.response?.data
            };
        }
    },

    // Get interview analytics/statistics
    getInterviewAnalytics: async (sessionId) => {
        try {
            const response = await api.get(`/interview-analytics/${sessionId}`);
            
            return {
                success: true,
                data: response.data,
                message: 'Analytics retrieved successfully'
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Failed to get analytics',
                error: error.response?.data
            };
        }
    },

    // Health check for the API
    healthCheck: async () => {
        try {
            const response = await api.get('/health');
            
            return {
                success: true,
                data: response.data,
                message: 'API is healthy'
            };
        } catch (error) {
            return {
                success: false,
                message: 'API health check failed',
                error: error.response?.data
            };
        }
    }
};

