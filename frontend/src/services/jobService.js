import api from './api';

export const jobService = {
  getJobs: (params = {}) => api.get('/jobs', { params }).then((res) => res.data),
  getCategories: () => api.get('/jobs/categories').then((res) => res.data),
  getJobById: (id) => api.get(`/jobs/${id}`).then((res) => res.data),
  createJob: (payload) => api.post('/jobs', payload).then((res) => res.data),
  updateJob: (id, payload) => api.put(`/jobs/${id}`, payload).then((res) => res.data),
  deleteJob: (id) => api.delete(`/jobs/${id}`).then((res) => res.data),
};
