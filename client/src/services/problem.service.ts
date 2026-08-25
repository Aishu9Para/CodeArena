import api from './api';
import { Problem } from '../types';

export const problemService = {
  async list(params?: Record<string, string>) {
    const res = await api.get('/problems', { params });
    return res.data.data;
  },

  async get(id: string): Promise<Problem> {
    const res = await api.get(`/problems/${id}`);
    return res.data.data;
  },

  async create(data: Partial<Problem> & { examples?: unknown[]; testCases?: unknown[] }) {
    const res = await api.post('/problems', data);
    return res.data.data;
  },

  async update(id: string, data: Partial<Problem>) {
    const res = await api.put(`/problems/${id}`, data);
    return res.data.data;
  },

  async delete(id: string) {
    await api.delete(`/problems/${id}`);
  },

  async getMyProblems() {
    const res = await api.get('/problems/my');
    return res.data.data;
  },
};
