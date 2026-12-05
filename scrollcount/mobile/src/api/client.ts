import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Production vs Development API URL ────────────────────────────
// Change PRODUCTION_URL to your Railway/Render deployment URL after deploying.
// The app will use PRODUCTION_URL in release builds and DEV_URL in debug builds.
const PRODUCTION_URL = 'https://YOUR-BACKEND.up.railway.app/api'; // ← UPDATE THIS
const DEV_URL = 'http://192.168.0.5:8080/api';

const BASE_URL = __DEV__ ? DEV_URL : PRODUCTION_URL;

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60s to tolerate Render free-tier cold starts
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach JWT access token
client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: handle 401 by attempting token refresh (exclude auth endpoints)
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isAuthRequest =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/register');

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRequest) {
      originalRequest._retry = true;

      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefresh } = res.data;

        await AsyncStorage.setItem('accessToken', accessToken);
        await AsyncStorage.setItem('refreshToken', newRefresh);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return client(originalRequest);
      } catch (refreshError) {
        // Refresh failed – clear tokens (forces re-login)
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default client;
