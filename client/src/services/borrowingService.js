import api from './api';

export const borrowingService = {
  getAll: (params) => api.get('/borrowings', { params }),
  getById: (id) => api.get(`/borrowings/${id}`),
  getActive: () => api.get('/borrowings/active'),
  create: (data) => api.post('/borrowings', data),
  returnBook: (id, data) => api.put(`/borrowings/${id}/return`, data),
};
