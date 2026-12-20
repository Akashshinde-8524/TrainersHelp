import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer Token
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

function buildNormalizedError(error) {
  const response = error.response;
  if (!response) {
    const netErr = new Error('Unable to reach the server. Please verify the backend service is running.');
    netErr.isNetworkError = true;
    netErr.status = 0;
    return netErr;
  }

  const { status, data } = response;
  const isJsonPayload = data && typeof data === 'object';

  // Proxy / gateway errors when backend is unreachable return non-JSON 500/502/503/504
  if (!isJsonPayload && status >= 500) {
    const proxyErr = new Error('Server is unreachable or returned an invalid response. Please check that the backend is running.');
    proxyErr.isNetworkError = true;
    proxyErr.status = status;
    return proxyErr;
  }

  let message = (isJsonPayload && data.message) || error.message || 'Request failed';
  if (isJsonPayload && status === 400 && data.data && typeof data.data === 'object') {
    const fieldMessages = Object.values(data.data).filter((v) => typeof v === 'string');
    if (fieldMessages.length > 0) {
      message = fieldMessages.join(' • ');
    }
  }

  const normalized = new Error(message);
  normalized.status = status;
  normalized.data = isJsonPayload ? data.data : null;
  normalized.success = false;
  return normalized;
}

// Response Interceptor: Handle Global 401s & Normalize Error Responses
axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // If unauthorized and not already on auth page, redirect to appropriate portal login
      const path = window.location.pathname;
      const isAuthPath =
        path.startsWith('/login') ||
        path.startsWith('/register') ||
        path.startsWith('/trainer/login') ||
        path.startsWith('/trainer/register') ||
        path.startsWith('/client/login') ||
        path.startsWith('/client/register');
      if (!isAuthPath) {
        if (path.startsWith('/trainer')) {
          window.location.href = '/trainer/login';
        } else if (path.startsWith('/client')) {
          window.location.href = '/client/login';
        } else {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(buildNormalizedError(error));
  }
);

export default axiosClient;
