import api from './client';

export const getReports = () =>
  api.get('/reports').then((r) => r.data);

export const getReport = (id) =>
  api.get(`/reports/${id}`).then((r) => r.data);

export const createReport = (formData) =>
  api.post('/reports', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);

export const updateReport = (id, data) =>
  api.patch(`/reports/${id}`, data).then((r) => r.data);

export const getAnalytics = () =>
  api.get('/analytics/summary').then((r) => r.data);
