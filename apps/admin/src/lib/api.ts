import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8090',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Redirect to login if unauthorized
      localStorage.removeItem('adminToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// User management API endpoints
export const userApi = {
  // Get all users with pagination and filters
  getUsers: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
  }) => {
    const response = await api.get('/api/users', { params });
    return response.data;
  },

  // Get user by ID
  getUser: async (id: string) => {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  },

  // Update user
  updateUser: async (
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string;
      role?: string;
      status?: string;
    }
  ) => {
    const response = await api.put(`/api/users/${id}`, data);
    return response.data;
  },

  // Delete user
  deleteUser: async (id: string) => {
    const response = await api.delete(`/api/users/${id}`);
    return response.data;
  },

  // Get user statistics
  getUserStats: async () => {
    const response = await api.get('/api/users/stats');
    return response.data;
  },
};

// Authentication API
export const authApi = {
  // Admin login
  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post('/api/users/login', credentials);
    return response.data;
  },

  // Verify token
  verifyToken: async () => {
    const response = await api.get('/api/users/profile');
    return response.data;
  },

  // Logout
  logout: async () => {
    localStorage.removeItem('adminToken');
    window.location.href = '/login';
  },
};

export default api;
