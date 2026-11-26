import api from './api';

export const applicationService = {
  apply: (formData) =>
    api
      .post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data),
  getMyApplications: (params = {}) =>
    api.get('/applications/my', { params }).then((res) => res.data),
  getRecruiterApplications: () =>
    api.get('/applications/recruiter').then((res) => res.data),
  getJobApplications: (jobId) =>
    api.get(`/applications/job/${jobId}`).then((res) => res.data),
  updateStatus: (id, status) =>
    api.put(`/applications/${id}/status`, { status }).then((res) => res.data),
  downloadResumeBlob: (id) =>
    api.get(`/applications/${id}/resume`, { responseType: 'blob' }).then((res) => res.data),
};
