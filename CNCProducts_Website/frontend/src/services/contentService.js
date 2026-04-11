import api, { unwrap } from './api';
import { normalizeMediaUrls } from './mediaUrl';

async function getNormalized(requestPromise) {
  return normalizeMediaUrls(unwrap(await requestPromise));
}

export const contentService = {
  getNavigation: async () => getNormalized(api.get('/api/public/navigation')),
  getPage: async (slug) => getNormalized(api.get(`/api/public/pages/${slug}`)),
  getServices: async () => getNormalized(api.get('/api/public/services')),
  getService: async (slug) => getNormalized(api.get(`/api/public/services/${slug}`)),
  getPortfolio: async (page = 0, size = 6) => getNormalized(api.get('/api/public/portfolio', { params: { page, size } })),
  getPortfolioItem: async (slug) => getNormalized(api.get(`/api/public/portfolio/${slug}`)),
  getBlog: async (page = 0, size = 6) => getNormalized(api.get('/api/public/blog', { params: { page, size } })),
  getBlogPost: async (slug) => getNormalized(api.get(`/api/public/blog/${slug}`)),
  getClients: async () => getNormalized(api.get('/api/public/clients')),
  getQa: async () => getNormalized(api.get('/api/public/qa')),
  getContacts: async () => getNormalized(api.get('/api/public/contacts')),
  getContactTypes: async () => getNormalized(api.get('/api/public/contact-types')),
  submitContact: async (data) => getNormalized(api.post('/api/public/contact-submissions', data)),
};
