import api from './api';

export const submissionService = {
  async submit(data: { problemId: string; contestId?: string; language: string; code?: string; file?: File }) {
    const form = new FormData();
    form.append('problemId', data.problemId);
    form.append('language', data.language);
    if (data.contestId) form.append('contestId', data.contestId);
    if (data.code) form.append('code', data.code);
    if (data.file) form.append('file', data.file);

    const res = await api.post('/submissions', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  async getMySubmissions(params?: Record<string, string>) {
    const res = await api.get('/submissions/my', { params });
    return res.data.data;
  },

  async get(id: string) {
    const res = await api.get(`/submissions/${id}`);
    return res.data.data;
  },

  async getContestSubmissions(contestId: string) {
    const res = await api.get(`/submissions/contest/${contestId}`);
    return res.data.data;
  },
};
