import api from './api';

export const adminService = {
  async getAnalytics() {
    const res = await api.get('/admin/analytics');
    return res.data.data;
  },
  async getUsers(params?: Record<string, string>) {
    const res = await api.get('/admin/users', { params });
    return res.data.data;
  },
  async blockUser(id: string) { const r = await api.patch(`/admin/users/${id}/block`); return r.data.data; },
  async unblockUser(id: string) { const r = await api.patch(`/admin/users/${id}/unblock`); return r.data.data; },
  async deleteUser(id: string) { await api.delete(`/admin/users/${id}`); },
  async changeRole(id: string, role: string) {
    const r = await api.patch(`/admin/users/${id}/role`, { role });
    return r.data.data;
  },
  async getReports(params?: Record<string, string>) {
    const res = await api.get('/admin/reports', { params });
    return res.data.data;
  },
  async resolveReport(id: string, status: string, resolvedNote?: string) {
    const r = await api.patch(`/admin/reports/${id}/resolve`, { status, resolvedNote });
    return r.data.data;
  },
  async declareResults(contestId: string) {
    const r = await api.patch(`/admin/contests/${contestId}/results`);
    return r.data.data;
  },
};
