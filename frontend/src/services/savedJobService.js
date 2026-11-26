import api from './api';

export const savedJobService = {
  getSavedJobs: () => api.get('/saved-jobs').then((res) => res.data),
  saveJob: (jobId) => api.post(`/saved-jobs/${jobId}`).then((res) => res.data),
  removeSavedJob: (jobId) => api.delete(`/saved-jobs/${jobId}`).then((res) => res.data),
};
