import api from './test';

const AuthService = {
    login: async (credentials) => {
        try {
            const response = await api.post('/auth/login', credentials);
            if (response.data.token) {
                localStorage.setItem('user', JSON.stringify(response.data));
            }
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    logout: () => {
        localStorage.removeItem('user');
    },

    register: async (user) => {
        try {
            console.log("api called");
            const response = await api.post('/auth/register', user);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    getCurrentUser: () => {
        return JSON.parse(localStorage.getItem('user'));
    },

    isAuthenticated: () => {
        const user = localStorage.getItem('user');
        return !!user;
    }
};

export default AuthService;