import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/admin';

// Create axios instance
const adminApi = axios.create({
    baseURL: API_BASE_URL,
});

// Request interceptor to add auth token
adminApi.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('adminToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for handling errors
adminApi.interceptors.response.use(
    (response) => response.data,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminData');
            window.location.href = '/admin/login';
        }
        return Promise.reject(error);
    }
);

export const adminService = {
    // Auth
    login: async (credentials) => {
        try {
            const response = await adminApi.post('/login', credentials);
            return response;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Dashboard stats
    getDashboardStats: async () => {
        try {
            const response = await adminApi.get('/dashboard/stats');
            return response;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Get all interviews with filters
    getAllInterviews: async (filters = {}) => {
        try {
            const params = new URLSearchParams();
            Object.keys(filters).forEach(key => {
                if (filters[key] !== '' && filters[key] !== null && filters[key] !== undefined) {
                    params.append(key, filters[key]);
                }
            });
            
            const response = await adminApi.get(`/interviews?${params.toString()}`);
            return response;
        } catch (error) {
            throw error.response?.data || error;
        }
    },

    // Get interview details
    getInterviewDetails: async (interviewId) => {
        try {
            const response = await adminApi.get(`/interviews/${interviewId}`);
            return response;
        } catch (error) {
            throw error.response?.data || error;
        }
    }
};