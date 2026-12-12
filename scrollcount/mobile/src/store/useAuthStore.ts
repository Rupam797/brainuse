import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth';
import { signOutGoogle } from '../services/googleAuth';
import { useSubscriptionStore } from './useSubscriptionStore';
import type { LoginForm, RegisterForm, AuthResponse } from '../types';

interface AuthState {
  user: { name: string; email: string; picture?: string | null } | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  initAuth: () => Promise<void>;
  login: (data: LoginForm) => Promise<void>;
  register: (data: RegisterForm) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initAuth: async () => {
    try {
      const accessToken = await AsyncStorage.getItem('accessToken');
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      const userStr = await AsyncStorage.getItem('user');

      if (accessToken && userStr) {
        set({
          accessToken,
          refreshToken,
          user: JSON.parse(userStr),
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({ isAuthenticated: false, isLoading: false });
      }
    } catch {
      set({ isAuthenticated: false, isLoading: false });
    }
  },

  login: async (data: LoginForm) => {
    set({ isLoading: true, error: null });
    try {
      const res: AuthResponse = await authApi.login(data);
      await AsyncStorage.setItem('accessToken', res.accessToken);
      await AsyncStorage.setItem('refreshToken', res.refreshToken);
      const user = { name: res.name, email: res.email, picture: res.picture };
      await AsyncStorage.setItem('user', JSON.stringify(user));

      set({
        user,
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: any) {
      let message =
        err.response?.data?.message || err.message || 'Login failed. Please check your credentials.';
      if (err.message === 'Network Error' || !err.response) {
        message = 'Cannot reach backend server. Ensure backend is running and phone is on the same network.';
      }
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  register: async (data: RegisterForm) => {
    set({ isLoading: true, error: null });
    try {
      const res: AuthResponse = await authApi.register(data);
      await AsyncStorage.setItem('accessToken', res.accessToken);
      await AsyncStorage.setItem('refreshToken', res.refreshToken);
      const user = { name: res.name, email: res.email, picture: res.picture };
      await AsyncStorage.setItem('user', JSON.stringify(user));

      set({
        user,
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: any) {
      let message =
        err.response?.data?.message || err.message || 'Registration failed. Please try again.';
      if (err.message === 'Network Error' || !err.response) {
        message = 'Cannot reach backend server. Ensure backend is running and phone is on the same network.';
      }
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  loginWithGoogle: async (idToken: string) => {
    set({ isLoading: true, error: null });
    try {
      const res: AuthResponse = await authApi.loginWithGoogle(idToken);
      await AsyncStorage.setItem('accessToken', res.accessToken);
      await AsyncStorage.setItem('refreshToken', res.refreshToken);
      const user = { name: res.name, email: res.email, picture: res.picture };
      await AsyncStorage.setItem('user', JSON.stringify(user));

      set({
        user,
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: any) {
      let message =
        err.response?.data?.message || err.message || 'Google sign-in failed. Please try again.';
      if (err.message === 'Network Error' || !err.response) {
        message = 'Cannot reach backend server. Ensure backend is running and phone is on the same network.';
      }
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  logout: async () => {
    await signOutGoogle();
    await useSubscriptionStore.getState().resetSubscriptionLocal();
    await AsyncStorage.multiRemove([
      'accessToken',
      'refreshToken',
      'user',
      '@brainuse_leaderboard',
      '@brainuse_invite_code',
    ]);
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));
