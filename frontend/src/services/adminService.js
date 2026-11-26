import api from './api';

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard').then((res) => res.data),
  getUsers: (params = {}) => api.get('/admin/users', { params }).then((res) => res.data),
  toggleUserStatus: (id, isActive) =>
    api.put(`/admin/users/${id}/status`, { isActive }).then((res) => res.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((res) => res.data),
  getJobs: (params = {}) => api.get('/admin/jobs', { params }).then((res) => res.data),
  updateJobStatus: (id, payload) =>
    api.put(`/admin/jobs/${id}/status`, payload).then((res) => res.data),
  getApplications: (params = {}) =>
    api.get('/admin/applications', { params }).then((res) => res.data),
};
