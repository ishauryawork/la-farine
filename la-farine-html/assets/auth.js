import { api } from './api.js';

export const auth = {
  async login(email, password) {
    const data = await api.auth.login({ email, password });
    if (data.token) {
      localStorage.setItem('lafarine_token', data.token);
      localStorage.setItem('lafarine_user', JSON.stringify(data.user));
    }
    return data;
  },

  async signup(email, password, fullName) {
    const data = await api.auth.signup({ email, password, fullName });
    return data;
  },

  async logout() {
    try { await api.auth.logout(); } catch {}
    localStorage.removeItem('lafarine_token');
    localStorage.removeItem('lafarine_user');
    window.location.href = '/';
  },

  async me() {
    const token = localStorage.getItem('lafarine_token');
    if (!token) return null;
    try {
      const user = await api.auth.me();
      localStorage.setItem('lafarine_user', JSON.stringify(user));
      return user;
    } catch {
      localStorage.removeItem('lafarine_token');
      localStorage.removeItem('lafarine_user');
      return null;
    }
  },

  getUser() {
    try { return JSON.parse(localStorage.getItem('lafarine_user')); } catch { return null; }
  },

  getToken() {
    return localStorage.getItem('lafarine_token');
  },

  isLoggedIn() {
    return !!localStorage.getItem('lafarine_token');
  },

  isAdmin() {
    const user = this.getUser();
    return user?.is_admin === true;
  },

  async updateProfile(data) {
    const updated = await api.auth.updateProfile(data);
    localStorage.setItem('lafarine_user', JSON.stringify(updated));
    return updated;
  }
};
