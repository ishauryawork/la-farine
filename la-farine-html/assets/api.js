const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('lafarine_token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  get: (ep) => request(ep),
  post: (ep, body) => request(ep, { method: 'POST', body: JSON.stringify(body) }),
  put: (ep, body) => request(ep, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (ep, body) => request(ep, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (ep) => request(ep, { method: 'DELETE' }),

  products: {
    list: () => request('/products-get'),
    get: (slug) => request(`/product-get?slug=${slug}`),
    create: (data) => request('/products-create', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/products-update?id=${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/products-delete?id=${id}`, { method: 'DELETE' }),
  },

  auth: {
    signup: (data) => request('/auth-signup', { method: 'POST', body: JSON.stringify(data) }),
    login: (data) => request('/auth-login', { method: 'POST', body: JSON.stringify(data) }),
    logout: () => request('/auth-logout', { method: 'POST' }),
    me: () => request('/auth-me'),
    updateProfile: (data) => request('/auth-profile', { method: 'PUT', body: JSON.stringify(data) }),
  },

  orders: {
    create: (data) => request('/orders-create', { method: 'POST', body: JSON.stringify(data) }),
    list: () => request('/orders-list'),
    get: (id) => request(`/orders-get?id=${id}`),
    updateStatus: (id, status) => request(`/orders-status?id=${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
  },

  payments: {
    create: (data) => request('/payments-create', { method: 'POST', body: JSON.stringify(data) }),
    verify: (data) => request('/payments-verify', { method: 'POST', body: JSON.stringify(data) }),
  },

  blog: {
    list: () => request('/blog-list'),
    get: (slug) => request(`/blog-get?slug=${slug}`),
    create: (data) => request('/blog-create', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/blog-update?id=${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/blog-delete?id=${id}`, { method: 'DELETE' }),
  },

  contact: {
    submit: (data) => request('/contact-submit', { method: 'POST', body: JSON.stringify(data) }),
  },

  newsletter: {
    subscribe: (email) => request('/newsletter-subscribe', { method: 'POST', body: JSON.stringify({ email }) }),
  },

  hours: {
    get: () => request('/hours-get'),
  },

  testimonials: {
    get: () => request('/testimonials-get'),
  },

  gallery: {
    get: () => request('/gallery-get'),
  },

  settings: {
    get: () => request('/settings-get'),
  },

  admin: {
    dashboard: () => request('/admin-dashboard'),
  },
};
