import api from './api';
import { Contest, Registration } from '../types';

export const contestService = {
  async list(params?: Record<string, string>) {
    const res = await api.get('/contests', { params });
    return res.data.data;
  },

  async get(id: string): Promise<Contest> {
    const res = await api.get(`/contests/${id}`);
    return res.data.data;
  },

  async register(id: string, password?: string) {
    const res = await api.post(`/contests/${id}/register`, { password });
    return res.data.data;
  },

  async getMyContests(): Promise<Registration[]> {
    const res = await api.get('/contests/my/registered');
    return res.data.data;
  },

  async create(data: FormData) {
    const res = await api.post('/contests', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  async update(id: string, data: FormData) {
    const res = await api.put(`/contests/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  async delete(id: string) {
    await api.delete(`/contests/${id}`);
  },

  async getOrganizerContests() {
    const res = await api.get('/contests/organizer/my');
    return res.data.data;
  },

  async getParticipants(id: string, params?: Record<string, string>) {
    const res = await api.get(`/contests/${id}/participants`, { params });
    return res.data.data;
  },

  async addProblem(contestId: string, problemId: string, orderIndex: number, maxScore: number) {
    const res = await api.post(`/contests/${contestId}/problems`, { problemId, orderIndex, maxScore });
    return res.data.data;
  },

  async removeProblem(contestId: string, problemId: string) {
    await api.delete(`/contests/${contestId}/problems/${problemId}`);
  },

  // Admin
  async getAllAdmin(params?: Record<string, string>) {
    const res = await api.get('/contests/admin/all', { params });
    return res.data.data;
  },

  async approve(id: string) {
    const res = await api.patch(`/contests/${id}/approve`);
    return res.data.data;
  },

  async reject(id: string, reason?: string) {
    const res = await api.patch(`/contests/${id}/reject`, { reason });
    return res.data.data;
  },
};
