import axios from 'axios';
import SecureStore from './storage';

// Uses Expo environment variables or defaults to localhost
// For Android Emulator, use 10.0.2.2 instead of localhost
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://school-platform-api-4yfq.onrender.com/api';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use(async (config) => {
    try {
        const token = await SecureStore.getItemAsync('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    } catch (error) {
        console.error("Error retrieving token from SecureStore", error);
    }
    return config;
});

export default api;
