import axiosClient from './axiosClient';

export const trainerApi = {
  getDashboard: () => axiosClient.get('/trainer/dashboard'),
  getClients: (search) => axiosClient.get('/trainer/clients', { params: { search } }),
  getClientDetails: (clientId) => axiosClient.get(`/trainer/clients/${clientId}`),
  createInvite: (data) => axiosClient.post('/trainer/clients/invite', data),
  getInvitations: () => axiosClient.get('/trainer/clients/invitations'),
  updateProfile: (profileData) => axiosClient.put('/trainer/profile', profileData),
};
