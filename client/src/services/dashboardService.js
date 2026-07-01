import api from './api';

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
};

export const reportService = {
  getBorrowReport: (params) => api.get('/reports/borrow', { params }),
  getReturnReport: (params) => api.get('/reports/return', { params }),
};
