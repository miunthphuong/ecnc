import axios from 'axios';

const API_TIMEOUT_MS = 12000;
const API_RETRY_DELAY_MS = 350;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  timeout: API_TIMEOUT_MS,
});

api.interceptors.request.use((config) => {
  const requestUrl = String(config.url || '');
  const isAdminApiRequest = requestUrl.startsWith('/api/admin');
  const token = localStorage.getItem('ecnc-admin-token');
  if (token && isAdminApiRequest) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function unwrap(response) {
  return response.data.data;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config || {};
    const method = String(config.method || 'get').toLowerCase();
    const canRetry = method === 'get' && !config.__retryOnce && (error.code === 'ECONNABORTED' || !error.response);

    if (canRetry) {
      config.__retryOnce = true;
      await new Promise((resolve) => setTimeout(resolve, API_RETRY_DELAY_MS));
      return api(config);
    }

    if (!error.response) {
      error.response = {
        data: {
          message: error.code === 'ECONNABORTED'
            ? 'The server is taking too long to respond. Please try again.'
            : 'Unable to reach the server. Please check your connection and try again.',
        },
      };
    } else if (!error.response.data?.message) {
      error.response.data = {
        ...error.response.data,
        message: 'The request could not be completed. Please try again.',
      };
    }

    return Promise.reject(error);
  },
);

export default api;
