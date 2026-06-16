import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const apiClient = axios.create({ baseURL: API });

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('mlvpn_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authApi = {
  register: (data) => apiClient.post('/auth/register', data).then(r => r.data),
  login: (data) => apiClient.post('/auth/login', data).then(r => r.data),
  me: () => apiClient.get('/auth/me').then(r => r.data),
  updateProfile: (data) => apiClient.put('/auth/profile', data).then(r => r.data),
  changePassword: (data) => apiClient.post('/auth/change-password', data).then(r => r.data),
};

export const plansApi = {
  list: () => apiClient.get('/plans').then(r => r.data),
};

export const subsApi = {
  purchase: (plan_id) => apiClient.post('/subscriptions/purchase', { plan_id }).then(r => r.data),
  mine: () => apiClient.get('/subscriptions').then(r => r.data),
  active: () => apiClient.get('/subscriptions/active').then(r => r.data),
};
