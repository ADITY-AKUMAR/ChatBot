import axios from 'axios';

const API_URL = 'http://localhost:8082/api';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to include auth token in headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('userToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API calls
export const registerUser = async (userData) => {
  return api.post('/auth/register', userData);
};

export const loginUser = async (credentials) => {
  return api.post('/auth/login', credentials);
};

export const getUserProfile = async () => {
  return api.get('/auth/profile');
};

export const updateUserProfile = async (userData) => {
  return api.put('/auth/profile', userData);
};

export const updateOnlineStatus = async (isOnline) => {
  return api.put('/auth/status', { isOnline });
};

// User API calls
export const getAllUsers = async () => {
  return api.get('/users');
};

export const getUserById = async (userId) => {
  return api.get(`/users/${userId}`);
};

export const getUserContacts = async () => {
  return api.get('/users/contacts');
};

export const searchUsers = async (keyword) => {
  return api.get(`/users/search?keyword=${keyword}`);
};

// Message API calls
export const sendMessage = async (messageData) => {
  return api.post('/messages', messageData);
};

export const sendFileMessage = async (receiverId, messageType, formData) => {
  try {
    const token = localStorage.getItem('userToken');
    if (!token) {
      throw new Error('Authentication token not found. Please log in again.');
    }
    
    const fileApi = axios.create({
      baseURL: API_URL,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return await fileApi.post('/messages/upload', formData, {
      params: { receiverId, messageType }
    });
  } catch (error) {
    console.error('API sendFileMessage error:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      // Handle authentication error
      localStorage.removeItem('userToken'); // Clear invalid token
      throw new Error('Your session has expired. Please log in again.');
    }
    throw error;
  }
};

export const getMessages = async (userId) => {
  return api.get(`/messages/${userId}`);
};

export const markMessagesAsRead = async (userId) => {
  return api.put(`/messages/read/${userId}`);
};

export const deleteMessage = async (messageId) => {
  return api.delete(`/messages/${messageId}`);
};

export default api;