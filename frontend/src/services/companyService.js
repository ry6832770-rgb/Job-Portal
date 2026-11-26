import api from './api';

export const companyService = {
  getCompanies: (params = {}) => api.get('/companies', { params }).then((res) => res.data),
  getMyCompany: () => api.get('/companies/my').then((res) => res.data),
  getCompanyById: (id) => api.get(`/companies/${id}`).then((res) => res.data),
  createCompany: (formData) =>
    api
      .post('/companies', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data),
  updateCompany: (id, formData) =>
    api
      .put(`/companies/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data),
};
