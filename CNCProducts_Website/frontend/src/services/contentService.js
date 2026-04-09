import api, { unwrap } from './api';

export const contentService = {
  getNavigation: async () => unwrap(await api.get('/api/public/navigation')),
  getPage: async (slug) => unwrap(await api.get(`/api/public/pages/${slug}`)),
  getServices: async () => unwrap(await api.get('/api/public/services')),
  getService: async (slug) => unwrap(await api.get(`/api/public/services/${slug}`)),
  getPortfolio: async (page = 0, size = 6) => unwrap(await api.get('/api/public/portfolio', { params: { page, size } })),
  getPortfolioItem: async (slug) => unwrap(await api.get(`/api/public/portfolio/${slug}`)),
  getBlog: async (page = 0, size = 6) => unwrap(await api.get('/api/public/blog', { params: { page, size } })),
  getBlogPost: async (slug) => unwrap(await api.get(`/api/public/blog/${slug}`)),
  getClients: async () => unwrap(await api.get('/api/public/clients')),
  getQa: async () => unwrap(await api.get('/api/public/qa')),
  getContacts: async () => unwrap(await api.get('/api/public/contacts')),
  getContactTypes: async () => unwrap(await api.get('/api/public/contact-types')),
  submitContact: async (data) => unwrap(await api.post('/api/public/contact-submissions', data)),
};
