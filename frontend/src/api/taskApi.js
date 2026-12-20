import axiosClient from './axiosClient';

export const taskApi = {
  getTasksForClient: (clientId) => axiosClient.get(`/tasks/client/${clientId}`),
  createTask: (clientId, taskData) => axiosClient.post(`/tasks/client/${clientId}`, taskData),
  updateTask: (taskId, taskData) => axiosClient.put(`/tasks/${taskId}`, taskData),
  deleteTask: (taskId) => axiosClient.delete(`/tasks/${taskId}`),
  toggleTask: (taskId, date) => axiosClient.post(`/tasks/${taskId}/toggle`, null, { params: { date } }),
};
