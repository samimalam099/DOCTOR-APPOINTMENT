import axios from 'axios';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// Determine cross-platform API URL (localhost for Web, 10.0.2.2 for Android Emulator)
const getApiUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  if (Constants.expoConfig?.extra?.apiUrl) {
    return Constants.expoConfig.extra.apiUrl;
  }
  if (Platform.OS === 'web') {
    return 'http://localhost:5000/api';
  }
  return 'http://10.0.2.2:5000/api';
};

const API_URL = getApiUrl();

export const ACCESS_TOKEN_KEY = 'docconnect_access_token';
export const REFRESH_TOKEN_KEY = 'docconnect_refresh_token';
export const USER_DATA_KEY = 'docconnect_user_data';

// Cross-Platform Storage Abstraction (localStorage on Web, SecureStore on Native)
export const storage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      try {
        return typeof window !== 'undefined' ? localStorage.getItem(key) : null;
      } catch (e) {
        return null;
      }
    }
    try {
      return await SecureStore.getItemAsync(key);
    } catch (e) {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem(key, value);
        }
      } catch (e) {}
      return;
    }
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (e) {}
  },

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(key);
        }
      } catch (e) {}
      return;
    }
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (e) {}
  },
};

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await storage.getItem(ACCESS_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Auto-Refresh Expired JWT Tokens
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await storage.getItem(REFRESH_TOKEN_KEY);
        if (refreshToken) {
          const res = await axios.post(`${API_URL}/auth/refresh-token`, { token: refreshToken });
          if (res.data.success && res.data.accessToken) {
            await storage.setItem(ACCESS_TOKEN_KEY, res.data.accessToken);
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${res.data.accessToken}`;
            originalRequest.headers['Authorization'] = `Bearer ${res.data.accessToken}`;
            return apiClient(originalRequest);
          }
        }
      } catch (refreshErr) {
        await authService.logout();
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  async register(data: any) {
    const response = await apiClient.post('/auth/register', data);
    if (response.data.success) {
      await storage.setItem(ACCESS_TOKEN_KEY, response.data.data.accessToken);
      await storage.setItem(REFRESH_TOKEN_KEY, response.data.data.refreshToken);
      await storage.setItem(USER_DATA_KEY, JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  async login(email: string, password: string) {
    const response = await apiClient.post('/auth/login', { email, password });
    if (response.data.success) {
      await storage.setItem(ACCESS_TOKEN_KEY, response.data.data.accessToken);
      await storage.setItem(REFRESH_TOKEN_KEY, response.data.data.refreshToken);
      await storage.setItem(USER_DATA_KEY, JSON.stringify(response.data.data.user));
    }
    return response.data;
  },

  async getCurrentUser() {
    const userData = await storage.getItem(USER_DATA_KEY);
    return userData ? JSON.parse(userData) : null;
  },

  async logout() {
    await storage.removeItem(ACCESS_TOKEN_KEY);
    await storage.removeItem(REFRESH_TOKEN_KEY);
    await storage.removeItem(USER_DATA_KEY);
  }
};
