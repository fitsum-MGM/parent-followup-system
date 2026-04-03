import axios from 'axios';

// Automatically choose backend URL based on environment
const API_URL = "https://school-platform-api-4yfq.onrender.com/api" /* || 'http://localhost:8000/api' */;

const api = axios.create({
    baseURL: API_URL,
});

// Interceptor for JWT tokens
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
