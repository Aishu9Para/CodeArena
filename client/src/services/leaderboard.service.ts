import api from './api';

export const leaderboardService = {
  async get(contestId: string) {
    const res = await api.get(`/leaderboard/${contestId}`);
    return res.data.data;
  },
};
