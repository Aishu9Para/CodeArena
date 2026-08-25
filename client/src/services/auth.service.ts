import api from './api';
import { User } from '../types';

interface AuthResponse { user: User; token: string; }

export const authService = {
  async register(data: { name: string; email: string; password: string; college?: string }) {
    const res = await api.post<{ success: boolean; data: AuthResponse }>('/auth/register', data);
    return res.data.data;
  },

  async login(email: string, password: string) {
    const res = await api.post<{ success: boolean; data: AuthResponse }>('/auth/login', { email, password });
    return res.data.data;
  },

  async getMe() {
    const res = await api.get<{ success: boolean; data: User }>('/auth/me');
    return res.data.data;
  },

  async forgotPassword(email: string) {
    await api.post('/auth/forgot-password', { email });
  },

  async resetPassword(token: string, password: string) {
    await api.post('/auth/reset-password', { token, password });
  },

  async changePassword(currentPassword: string, newPassword: string) {
    await api.patch('/auth/change-password', { currentPassword, newPassword });
  },
};
