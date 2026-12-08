import api from './api';

export interface HintResponse {
  hint: string;
  level: number;
  label: string;
  problemTitle: string;
  hasMoreHints: boolean;
}

export const aiService = {
  /**
   * Get a progressive AI hint for a problem.
   * @param problemId  - The problem ID
   * @param hintLevel  - 1 (concept) → 2 (approach) → 3 (steps) → 4 (common mistake)
   * @param userCode   - Optional: student's current code for level 4 analysis
   */
  async getHint(problemId: string, hintLevel: number, userCode?: string): Promise<HintResponse> {
    const res = await api.post('/ai/hint', { problemId, hintLevel, userCode });
    return res.data.data as HintResponse;
  },
};
