import api from './api';

export const login = (username, password) =>
    api.post('/users/login/', { username, password });

export const register = (data) =>
    api.post('/users/register/', data);

export const getProfile = () =>
    api.get('/users/profile/');

export const updateProfile = (data) =>
    api.put('/users/profile/', data);

export const getParents = () =>
    api.get('/users/parents/');

export const getAllUsers = (role) =>
    api.get('/users/list/', { params: role ? { role } : {} });

export const getStudentsByRole = () =>
    api.get('/students/');
