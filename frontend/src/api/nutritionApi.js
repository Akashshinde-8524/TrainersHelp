import axiosClient from './axiosClient';

export const nutritionApi = {
  getPlan: () => axiosClient.get('/nutrition/plan'),
  getClientPlan: (clientId) => axiosClient.get(`/nutrition/plan/client/${clientId}`),
  updatePlan: (clientId, planData) => axiosClient.put(`/nutrition/plan/client/${clientId}`, planData),
  getMeals: (date) => axiosClient.get('/nutrition/meals', { params: { date } }),
  getClientMeals: (clientId, date) => axiosClient.get(`/nutrition/meals/client/${clientId}`, { params: { date } }),
  toggleMeal: (mealId) => axiosClient.post(`/nutrition/meals/${mealId}/toggle`),
  createMeal: (mealData) => axiosClient.post('/nutrition/meals', mealData),
  getRecipes: (category, search) => axiosClient.get('/recipes', { params: { category, search } }),
};
