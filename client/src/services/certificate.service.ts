import api from './api';

export const certificateService = {
  async getMyCertificates() {
    const res = await api.get('/certificates/my');
    return res.data.data;
  },
  async get(id: string) {
    const res = await api.get(`/certificates/${id}`);
    return res.data.data;
  },
  async generate(contestId: string) {
    const res = await api.post(`/certificates/contest/${contestId}/generate`);
    return res.data.data;
  },
};
