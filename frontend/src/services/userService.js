import api from './api';

export const userService = {
  getProfile: () => api.get('/users/profile').then((res) => res.data),
  updateProfile: (formData) =>
    api
      .put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data),
  submitContact: (payload) => api.post('/contact', payload).then((res) => res.data),
};
