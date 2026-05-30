import api from './client'

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/auth/register', data).then(r => r.data),
  login: (data) => api.post('/auth/login', data).then(r => r.data),
}

// ─── Users ────────────────────────────────────────────────────────────────────
export const userApi = {
  getMe: () => api.get('/users/me').then(r => r.data),
  updateMe: (data) => api.put('/users/me', data).then(r => r.data),
  getById: (id) => api.get(`/users/${id}`).then(r => r.data),
}

// ─── Notes ────────────────────────────────────────────────────────────────────
export const noteApi = {
  getAll: (course) => api.get('/notes', { params: course ? { course } : {} }).then(r => r.data),
  getById: (id) => api.get(`/notes/${id}`).then(r => r.data),
  upload: (formData) => api.post('/notes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data),
  delete: (id) => api.delete(`/notes/${id}`),
  downloadUrl: (id) => `/api/notes/${id}/download`,
}

// ─── Study Groups ─────────────────────────────────────────────────────────────
export const groupApi = {
  getAll: (subject) => api.get('/groups', { params: subject ? { subject } : {} }).then(r => r.data),
  getById: (id) => api.get(`/groups/${id}`).then(r => r.data),
  create: (data) => api.post('/groups', data).then(r => r.data),
  update: (id, data) => api.put(`/groups/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/groups/${id}`),
  join: (id) => api.post(`/groups/${id}/join`),
  leave: (id) => api.delete(`/groups/${id}/leave`),
  getMembers: (id) => api.get(`/groups/${id}/members`).then(r => r.data),
}

// ─── Study Sessions ───────────────────────────────────────────────────────────
export const sessionApi = {
  getAll: (params) => api.get('/sessions', { params }).then(r => r.data),
  getById: (id) => api.get(`/sessions/${id}`).then(r => r.data),
  create: (data) => api.post('/sessions', data).then(r => r.data),
  update: (id, data) => api.put(`/sessions/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/sessions/${id}`),
  join: (id) => api.post(`/sessions/${id}/join`),
  leave: (id) => api.delete(`/sessions/${id}/leave`),
  getParticipants: (id) => api.get(`/sessions/${id}/participants`).then(r => r.data),
}

// ─── Comments ─────────────────────────────────────────────────────────────────
export const commentApi = {
  getAll: (targetType, targetId) => api.get('/comments', { params: { targetType, targetId } }).then(r => r.data),
  create: (data) => api.post('/comments', data).then(r => r.data),
  update: (id, data) => api.put(`/comments/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/comments/${id}`),
}

// ─── Ratings ──────────────────────────────────────────────────────────────────
export const ratingApi = {
  getAll: (targetType, targetId) => api.get('/ratings', { params: { targetType, targetId } }).then(r => r.data),
  getAverage: (targetType, targetId) => api.get('/ratings/average', { params: { targetType, targetId } }).then(r => r.data),
  create: (data) => api.post('/ratings', data).then(r => r.data),
  update: (id, data) => api.put(`/ratings/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/ratings/${id}`),
}
