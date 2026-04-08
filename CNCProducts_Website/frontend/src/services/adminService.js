import api, { unwrap } from './api';

export const adminService = {
  login: async (payload) => unwrap(await api.post('/api/admin/auth/login', payload)),
  getDashboard: async () => unwrap(await api.get('/api/admin/dashboard')),
  listResource: async (endpoint, params = {}) => unwrap(await api.get(`/api/admin/${endpoint}`, { params })),
  getResource: async (endpoint, id) => unwrap(await api.get(`/api/admin/${endpoint}/${id}`)),
  createResource: async (endpoint, payload) => unwrap(await api.post(`/api/admin/${endpoint}`, payload)),
  updateResource: async (endpoint, id, payload) => unwrap(await api.put(`/api/admin/${endpoint}/${id}`, payload)),
  deleteResource: async (endpoint, id) => unwrap(await api.delete(`/api/admin/${endpoint}/${id}`)),
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const result = unwrap(await api.post('/api/admin/uploads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }));
    return result.path;
  },
};
