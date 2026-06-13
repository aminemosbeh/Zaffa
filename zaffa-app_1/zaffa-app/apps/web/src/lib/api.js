const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const token = () => localStorage.getItem('zaffa_token');

async function req(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && token()) headers.Authorization = `Bearer ${token()}`;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = data.error;
    throw new Error(typeof e === 'string' ? e : e?.formErrors?.join?.(', ') || 'Une erreur est survenue');
  }
  return data;
}

export const api = {
  // auth
  register: (b) => req('/auth/register', { method: 'POST', body: b }),
  login: (b) => req('/auth/login', { method: 'POST', body: b }),
  me: () => req('/auth/me', { auth: true }),
  // public
  categories: () => req('/categories'),
  aiSearch: (query) => req('/ai/search', { method: 'POST', body: { query } }),
  vendors: (q = {}) => req('/vendors?' + new URLSearchParams(q)),
  vendor: (id) => req('/vendors/' + id),
  availability: (id, month) => req(`/vendors/${id}/availability?month=${month}`),
  // couple
  favorites: () => req('/favorites', { auth: true }),
  addFavorite: (id) => req('/favorites/' + id, { method: 'POST', auth: true }),
  removeFavorite: (id) => req('/favorites/' + id, { method: 'DELETE', auth: true }),
  myBookings: () => req('/bookings', { auth: true }),
  book: (b) => req('/bookings', { method: 'POST', body: b, auth: true }),
  cancelBooking: (id) => req(`/bookings/${id}/cancel`, { method: 'PATCH', auth: true }),
  requestQuote: (b) => req('/leads', { method: 'POST', body: b, auth: true }),
  review: (b) => req('/reviews', { method: 'POST', body: b, auth: true }),
  getWedding: () => req('/wedding', { auth: true }),
  saveWedding: (b) => req('/wedding', { method: 'PUT', body: b, auth: true }),
  // vendor (self)
  myProfile: () => req('/vendor/me', { auth: true }),
  updateProfile: (b) => req('/vendor/me', { method: 'PUT', body: b, auth: true }),
  addPhoto: (url) => req('/vendor/me/photos', { method: 'POST', body: { url }, auth: true }),
  removePhoto: (id) => req('/vendor/me/photos/' + id, { method: 'DELETE', auth: true }),
  addService: (b) => req('/vendor/me/services', { method: 'POST', body: b, auth: true }),
  removeService: (id) => req('/vendor/me/services/' + id, { method: 'DELETE', auth: true }),
  unavailable: () => req('/vendor/me/unavailable', { auth: true }),
  addUnavailable: (date) => req('/vendor/me/unavailable', { method: 'POST', body: { date }, auth: true }),
  removeUnavailable: (date) => req('/vendor/me/unavailable', { method: 'DELETE', body: { date }, auth: true }),
  myStats: () => req('/vendor/me/stats', { auth: true }),
  vendorLeads: () => req('/leads/vendor', { auth: true }),
  updateLead: (id, status) => req('/leads/' + id, { method: 'PATCH', body: { status }, auth: true }),
  // IA & upload
  aiSearch: (query) => req('/ai/search', { method: 'POST', body: { query } }),
  uploadPhoto: async (file) => {
    const fd = new FormData(); fd.append('file', file);
    const headers = {}; const t = localStorage.getItem('zaffa_token'); if (t) headers.Authorization = `Bearer ${t}`;
    const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:4000') + '/upload', { method: 'POST', headers, body: fd });
    const d = await res.json(); if (!res.ok) throw new Error(d.error || 'Upload échoué'); return d;
  },
  // admin
  adminVendors: () => req('/admin/vendors', { auth: true }),
  verifyVendor: (id) => req(`/admin/vendors/${id}/verify`, { method: 'PATCH', auth: true }),
  adminStats: () => req('/admin/stats', { auth: true }),
};
