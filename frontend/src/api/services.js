import http from './http';

export const authApi = {
  ssoLogin: (payload) => http.post('/auth/sso-login', payload),
  profileLogin: (payload) => http.post('/auth/profile-login', payload),
  logout: (refreshToken) => http.post('/auth/logout', { refreshToken }),
  forgotPassword: (payload) => http.post('/auth/forgot-password', payload),
  resetPassword: (payload) => http.post('/auth/reset-password', payload)
};

export const masterApi = {
  categories: () => http.get('/master/categories'),
  subCategories: (categoryId) => http.get('/master/subcategories', { params: { categoryId } }),
  statuses: () => http.get('/master/statuses'),
  priorities: () => http.get('/master/priorities'),
  roles: () => http.get('/master/roles')
};

export const ticketApi = {
  list: (params) => http.get('/tickets', { params }),
  get: (id) => http.get(`/tickets/${id}`),
  create: (payload) => http.post('/tickets', payload),
  status: (id, payload) => http.patch(`/tickets/${id}/status`, payload),
  reassign: (id, payload) => http.patch(`/tickets/${id}/reassign`, payload),
  reopen: (id, payload) => http.patch(`/tickets/${id}/reopen`, payload),
  history: (id) => http.get(`/tickets/${id}/history`),
  upload: (id, formData) => http.post(`/tickets/${id}/attachments`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  requestClose: (id, payload) => http.post(`/tickets/${id}/request-close`, payload),
  approveClose: (id, payload) => http.post(`/tickets/${id}/approve-close`, payload)
};

export const dashboardApi = {
  me: () => http.get('/dashboards/me'),
  all: () => http.get('/dashboards/all')
};

export const notificationApi = {
  list: (unread = false) => http.get('/notifications', { params: { unread } }),
  markRead: (id) => http.patch(`/notifications/${id}/read`)
};

export const faqApi = {
  list: (params) => http.get('/faq', { params }),
  create: (payload) => http.post('/faq', payload),
  update: (id, payload) => http.patch(`/faq/${id}`, payload),
  delete: (id) => http.delete(`/faq/${id}`)
};

export const feedbackApi = {
  create: (payload) => http.post('/feedback', payload),
  metrics: () => http.get('/feedback/metrics')
};

export const adminApi = {
  users: (params) => http.get('/admin/users', { params }),
  createUser: (payload) => http.post('/admin/users', payload),
  deleteUser: (id, mode) => http.delete(`/admin/users/${id}`, { params: { mode } }),
  workflows: () => http.get('/admin/workflows'),
  deleteWorkflow: (id) => http.delete(`/admin/workflows/${id}`),
  createCategory: (payload) => http.post('/admin/categories', payload),
  updateCategory: (id, payload) => http.patch(`/admin/categories/${id}`, payload),
  createSubCategory: (payload) => http.post('/admin/subcategories', payload),
  workflow: (payload) => http.put('/admin/workflows', payload),
  config: (payload) => http.put('/admin/config', payload)
};

export const employeeApi = {
  list: (params) => http.get('/admin/employees', { params }),
  history: (employeeId) => http.get(`/admin/employees/${employeeId}/history`)
};

export const reportUrls = {
  excel: `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/reports/tickets.xlsx`,
  pdf: `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/reports/tickets.pdf`,
  csv: `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/reports/tickets.csv`
};

export const reportApi = {
  excel: () => http.get('/reports/tickets.xlsx', { responseType: 'blob' }),
  pdf: () => http.get('/reports/tickets.pdf', { responseType: 'blob' }),
  csv: () => http.get('/reports/tickets.csv', { responseType: 'blob' }),
  print: () => window.print()
};
