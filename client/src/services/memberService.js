import api from './api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return { Authorization: `Bearer ${token}` };
};

export const memberService = {
  getMyBorrowings: () => api.get('/borrowings/my', { headers: getAuthHeader() }),
  requestBorrow: (bookId) => api.post('/borrowings/request', { bookId }),
  
  // Rute pengelolaan member untuk Admin
  getAll: (params) => api.get('/members', { params }),
  getById: (id) => api.get(`/members/${id}`),
  create: (data) => api.post('/members', data),
  update: (id, data) => api.put(`/members/${id}`, data),
  delete: (id) => api.delete(`/members/${id}`),
};