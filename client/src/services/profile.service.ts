import api from './api';

export const profileService = {
  async getMe() {
    const res = await api.get('/profile/me');
    return res.data.data;
  },
  async getUser(userId: string) {
    const res = await api.get(`/profile/${userId}`);
    return res.data.data;
  },
  async update(data: { name?: string; college?: string; bio?: string; github?: string; linkedin?: string; website?: string }) {
    const res = await api.put('/profile/me', data);
    return res.data.data;
  },
  async uploadAvatar(file: File) {
    const form = new FormData();
    form.append('avatar', file);
    const res = await api.post('/profile/me/avatar', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
  async getStats(userId?: string) {
    const url = userId ? `/profile/${userId}/stats` : '/profile/me/stats';
    const res = await api.get(url);
    return res.data.data;
  },
};
