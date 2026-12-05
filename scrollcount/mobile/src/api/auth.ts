import client from './client';
import type { AuthResponse, LoginForm, RegisterForm } from '../types';

export const authApi = {
  register: async (data: RegisterForm): Promise<AuthResponse> => {
    const res = await client.post('/auth/register', data);
    return res.data;
  },

  login: async (data: LoginForm): Promise<AuthResponse> => {
    const res = await client.post('/auth/login', data);
    return res.data;
  },

  refresh: async (refreshToken: string): Promise<AuthResponse> => {
    const res = await client.post('/auth/refresh', { refreshToken });
    return res.data;
  },

  loginWithGoogle: async (idToken: string): Promise<AuthResponse> => {
    const res = await client.post('/auth/google', { idToken });
    return res.data;
  },
};
