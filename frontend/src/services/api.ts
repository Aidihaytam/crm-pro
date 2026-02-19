import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur Requête - Déjà correct avec 'access_token'
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur Réponse - Gestion 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        console.error('DEBUG - 401 Unauthorized:', error.response.data);

        // Si token invalide/expiré, déconnecter
        if (error.response.data?.message === 'Token invalide' ||
            error.response.data?.message === 'Token manquant') {
          localStorage.removeItem('access_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
      return Promise.reject(error);
    }
);

export const auth = {
  login: (email: string, password: string) =>
      api.post('/auth/login', { email, password }),
  register: (data: { email: string; password: string; firstName: string; lastName: string }) =>
      api.post('/auth/register', data),
};

export const leads = {
  getAll: () => api.get('/leads'),
  getOne: (id: number) => api.get(`/leads/${id}`),
  create: (data: any) => api.post('/leads', data),
  update: (id: number, data: any) => api.patch(`/leads/${id}`, data),
  delete: (id: number) => api.delete(`/leads/${id}`),
  convertToProspect: (id: number, data: any) => api.post(`/leads/${id}/convert-to-prospect`, data),
  convert: (id: number, data: any) => api.post(`/leads/${id}/convert`, data),
  getContactStats: () => api.get('/leads/stats/contact'),
  updateContactStatus: (id: number, data: any) => api.patch(`/leads/${id}/contact-status`, data),
};

export const leadContacts = {
  create: (data: any) => api.post('/lead-contacts', data),
  getByLead: (leadId: number) => api.get(`/lead-contacts/lead/${leadId}`),
  getPendingCallbacks: () => api.get('/lead-contacts/pending-callbacks'),
  getLeadsToContact: () => api.get('/lead-contacts/to-contact'),
};

export const activities = {
  getByLead: (leadId: number) => api.get(`/activities/lead/${leadId}`),
  create: (data: any) => api.post('/activities', data),
};

export const users = {
  getAll: () => api.get('/users'),
  getOne: (id: number) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: number, data: any) => api.patch(`/users/${id}`, data),
  updatePassword: (id: number, password: string) =>
      api.patch(`/users/${id}/password`, { password }),
  delete: (id: number) => api.delete(`/users/${id}`),
};