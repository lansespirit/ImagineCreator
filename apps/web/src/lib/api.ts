import axios, { AxiosResponse } from 'axios';
import { useAuthStore } from '@/store/auth';
import {
  CreateUserDto,
  LoginDto,
  UpdateUserDto,
  AuthResponse,
  User,
  ApiResponse,
} from '@/types/user';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8091/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  config => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const { refreshToken, clearTokens } = useAuthStore.getState();

      if (refreshToken) {
        try {
          const response = await refreshAccessToken(refreshToken);
          if (response?.data) {
            useAuthStore.getState().login(response.data);

            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
            return api(originalRequest);
          } else {
            throw new Error('Invalid refresh response');
          }
        } catch (refreshError) {
          clearTokens();
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      } else {
        clearTokens();
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// Auth API functions
export const authApi = {
  register: async (userData: CreateUserDto): Promise<ApiResponse<User>> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.post('/users/register', userData);
    return response.data;
  },

  login: async (credentials: LoginDto): Promise<ApiResponse<AuthResponse>> => {
    const response: AxiosResponse<ApiResponse<AuthResponse>> = await api.post(
      '/users/login',
      credentials
    );
    return response.data;
  },

  getProfile: async (): Promise<ApiResponse<User>> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.get('/users/profile');
    return response.data;
  },

  updateProfile: async (userData: UpdateUserDto): Promise<ApiResponse<User>> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.put('/users/profile', userData);
    return response.data;
  },

  refreshToken: async (refreshToken: string): Promise<ApiResponse<AuthResponse>> => {
    const response: AxiosResponse<ApiResponse<AuthResponse>> = await api.post('/users/refresh', {
      refreshToken,
    });
    return response.data;
  },
};

// Helper function for token refresh
const refreshAccessToken = async (refreshToken: string): Promise<ApiResponse<AuthResponse>> => {
  const response: AxiosResponse<ApiResponse<AuthResponse>> = await axios.post(
    `${API_BASE_URL}/users/refresh`,
    { refreshToken },
    { withCredentials: true }
  );
  return response.data;
};

export default api;
