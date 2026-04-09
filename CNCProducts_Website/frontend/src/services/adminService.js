import api, { unwrap } from './api';

export const adminService = {
  login: async (payload) => unwrap(await api.post('/api/admin/auth/login', payload)),
  getDashboard: async (params = {}) => unwrap(await api.get('/api/admin/dashboard', { params })),
  seedDashboardTestData: async () => unwrap(await api.post('/api/admin/dashboard/seed-test-data')),
  listResource: async (endpoint, params = {}) => unwrap(await api.get(`/api/admin/${endpoint}`, { params })),
  getResource: async (endpoint, id) => unwrap(await api.get(`/api/admin/${endpoint}/${id}`)),
  createResource: async (endpoint, payload) => unwrap(await api.post(`/api/admin/${endpoint}`, payload)),
  updateResource: async (endpoint, id, payload) => unwrap(await api.put(`/api/admin/${endpoint}/${id}`, payload)),
  deleteResource: async (endpoint, id) => unwrap(await api.delete(`/api/admin/${endpoint}/${id}`)),
    toggleResourceActive: async (endpoint, id) => unwrap(await api.patch(`/api/admin/${endpoint}/${id}/active`)),
  listContactSubmissions: async (params = { page: 0, size: 20 }) => unwrap(await api.get('/api/admin/contact-submissions', { params })),
  markContactSubmissionRead: async (id) => unwrap(await api.put(`/api/admin/contact-submissions/${id}/read`)),
  deleteContactSubmission: async (id) => unwrap(await api.delete(`/api/admin/contact-submissions/${id}`)),
  getSystemSettings: async () => unwrap(await api.get('/api/admin/system-settings')),
  updateSystemSettings: async (payload) => unwrap(await api.put('/api/admin/system-settings', payload)),
  sendSystemTestEmail: async (payload) => unwrap(await api.post('/api/admin/system-settings/test-email', payload)),
  getSystemEmailLogs: async (params = { page: 0, size: 20 }) => unwrap(await api.get('/api/admin/system-settings/email-logs', { params })),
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
