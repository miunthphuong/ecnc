import api, { unwrap } from './api';
import { normalizeMediaUrls } from './mediaUrl';

async function getNormalized(requestPromise) {
  return normalizeMediaUrls(unwrap(await requestPromise));
}

export const adminService = {
  login: async (payload) => getNormalized(api.post('/api/admin/auth/login', payload)),
  getDashboard: async (params = {}) => getNormalized(api.get('/api/admin/dashboard', { params })),
  seedDashboardTestData: async () => getNormalized(api.post('/api/admin/dashboard/seed-test-data')),
  listResource: async (endpoint, params = {}) => getNormalized(api.get(`/api/admin/${endpoint}`, { params })),
  getResource: async (endpoint, id) => getNormalized(api.get(`/api/admin/${endpoint}/${id}`)),
  createResource: async (endpoint, payload) => getNormalized(api.post(`/api/admin/${endpoint}`, payload)),
  updateResource: async (endpoint, id, payload) => getNormalized(api.put(`/api/admin/${endpoint}/${id}`, payload)),
  deleteResource: async (endpoint, id) => getNormalized(api.delete(`/api/admin/${endpoint}/${id}`)),
  toggleResourceActive: async (endpoint, id) => getNormalized(api.patch(`/api/admin/${endpoint}/${id}/active`)),
  listContactSubmissions: async (params = { page: 0, size: 20 }) => getNormalized(api.get('/api/admin/contact-submissions', { params })),
  markContactSubmissionRead: async (id) => getNormalized(api.put(`/api/admin/contact-submissions/${id}/read`)),
  replyContactSubmission: async (id, payload) => getNormalized(api.post(`/api/admin/contact-submissions/${id}/reply`, payload)),
  getContactSubmissionReplies: async (id, params = { size: 5 }) => getNormalized(api.get(`/api/admin/contact-submissions/${id}/replies`, { params })),
  deleteContactSubmission: async (id) => getNormalized(api.delete(`/api/admin/contact-submissions/${id}`)),
  sendCustomerEmail: async (id, payload) => getNormalized(api.post(`/api/admin/customers/${id}/email`, payload)),
  getSystemSettings: async () => getNormalized(api.get('/api/admin/system-settings')),
  updateSystemSettings: async (payload) => getNormalized(api.put('/api/admin/system-settings', payload)),
  sendSystemTestEmail: async (payload) => getNormalized(api.post('/api/admin/system-settings/test-email', payload)),
  getSystemEmailLogs: async (params = { page: 0, size: 20 }) => getNormalized(api.get('/api/admin/system-settings/email-logs', { params })),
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
