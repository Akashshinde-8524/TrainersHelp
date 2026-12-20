import axiosClient from './axiosClient';

export const clientApi = {
  getDashboard: () => axiosClient.get('/client/dashboard'),
  getProgress: (days = 7) => axiosClient.get('/client/progress', { params: { days } }),
  updateProfile: (data) => axiosClient.put('/client/profile', data),
  toggleTask: (taskId) => axiosClient.post(`/client/tasks/${taskId}/toggle`),
  getAvailableTrainers: (search) => axiosClient.get('/client/trainers', { params: { search } }),
};
