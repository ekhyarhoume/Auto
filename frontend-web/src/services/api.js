import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// Attach JWT automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── AUTH ──────────────────────────────────────
export const authAPI = {
  login:   (data) => api.post('/auth/login', data),
  register:(data) => api.post('/auth/register', data),
  me:      ()     => api.get('/auth/me'),
  profile: (data) => api.put('/auth/profile', data),
};

// ── ARTICLES ──────────────────────────────────
export const articleAPI = {
  list:       (params) => api.get('/articles', { params }),
  categories: ()       => api.get('/articles/categories'),
  get:        (id)     => api.get(`/articles/${id}`),
  create:     (data)   => api.post('/articles', data),
  update:     (id, data) => api.put(`/articles/${id}`, data),
  delete:     (id)     => api.delete(`/articles/${id}`),
};

// ── VENTES ────────────────────────────────────
export const venteAPI = {
  list:       (params)   => api.get('/ventes', { params }),
  mesCommandes: ()       => api.get('/ventes/mes-commandes'),
  get:        (id)       => api.get(`/ventes/${id}`),
  create:     (data)     => api.post('/ventes', data),
  updateStatut: (id, s)  => api.put(`/ventes/${id}/statut`, { statut: s }),
};

// ── COMMANDES EN LIGNE ────────────────────────
export const commandeAPI = {
  list:   ()     => api.get('/commandes'),
  get:    (id)   => api.get(`/commandes/${id}`),
  create: (data) => api.post('/commandes', data),
};

// ── ACHATS ────────────────────────────────────
export const achatAPI = {
  list:   (params) => api.get('/achats', { params }),
  get:    (id)     => api.get(`/achats/${id}`),
  create: (data)   => api.post('/achats', data),
};

// ── CLIENTS ───────────────────────────────────
export const clientAPI = {
  list:   (params)   => api.get('/clients', { params }),
  get:    (id)       => api.get(`/clients/${id}`),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id)       => api.delete(`/clients/${id}`),
};

// ── FOURNISSEURS ──────────────────────────────
export const fournisseurAPI = {
  list:   (params)   => api.get('/fournisseurs', { params }),
  get:    (id)       => api.get(`/fournisseurs/${id}`),
  create: (data)     => api.post('/fournisseurs', data),
  update: (id, data) => api.put(`/fournisseurs/${id}`, data),
  delete: (id)       => api.delete(`/fournisseurs/${id}`),
};

// ── DEVIS ─────────────────────────────────────
export const devisAPI = {
  list:    (params)       => api.get('/devis', { params }),
  get:     (id)           => api.get(`/devis/${id}`),
  create:  (data)         => api.post('/devis', data),
  traiter: (id, data)     => api.put(`/devis/${id}/traiter`, data),
};

// ── STATS ─────────────────────────────────────
export const statsAPI = {
  dashboard:         ()       => api.get('/stats/dashboard'),
  ventesParPeriode:  (params) => api.get('/stats/ventes-par-periode', { params }),
  articlesTop:       (params) => api.get('/stats/articles-top', { params }),
  ventesParType:     ()       => api.get('/stats/ventes-par-type'),
  achatsParPeriode:  (params) => api.get('/stats/achats-par-periode', { params }),
};
