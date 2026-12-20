import axiosClient from './axiosClient';

export const calculatorApi = {
  getProfile: () => axiosClient.get('/client/calculators/profile'),
  calculateBmi: (data) => axiosClient.post('/client/calculators/bmi', data),
  calculateBmr: (data) => axiosClient.post('/client/calculators/bmr', data),
  calculateTdee: (data) => axiosClient.post('/client/calculators/tdee', data),
  getHistory: (type = 'ALL') => axiosClient.get('/client/calculators/history', { params: { type } }),
  deleteHistoryItem: (id) => axiosClient.delete(`/client/calculators/history/${id}`),
  clearHistory: () => axiosClient.delete('/client/calculators/history'),
};
