import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Add token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth
export const login = (username, password) => api.post('/auth/login', { username, password });
export const verifyToken = () => api.get('/auth/verify');

// Staff
export const getStaff = () => api.get('/staff');
export const addStaff = (data) => api.post('/staff', data);
export const updateStaff = (id, data) => api.put(`/staff/${id}`, data);
export const deleteStaff = (id) => api.delete(`/staff/${id}`);

// Duties
export const getDuties = () => api.get('/duties');
export const addDuty = (data) => api.post('/duties', data);
export const updateDuty = (id, data) => api.put(`/duties/${id}`, data);
export const deleteDuty = (id) => api.delete(`/duties/${id}`);

// Assignments
export const getAssignments = (params) => api.get('/assignments', { params });
export const addAssignment = (data) => api.post('/assignments', data);
export const deleteAssignment = (id) => api.delete(`/assignments/${id}`);

// Router (public)
export const routeFindStaff = (data) => api.post('/router/find-staff', data);

// Departments
export const getDepartments = () => api.get('/departments');

// Reset
export const resetDatabase = () => api.post('/reset');