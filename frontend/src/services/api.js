import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

export const getStats = () => api.get('/stats').then(r => r.data);
export const getStateDistribution = () => api.get('/stats/state-distribution').then(r => r.data);
export const getDeliveryDistribution = () => api.get('/stats/delivery-distribution').then(r => r.data);
export const getStates = () => api.get('/states').then(r => r.data);
export const getDistricts = (state) => api.get(`/states/${encodeURIComponent(state)}/districts`).then(r => r.data);
export const getTaluks = (state, district) =>
  api.get(`/states/${encodeURIComponent(state)}/districts/${encodeURIComponent(district)}/taluks`).then(r => r.data);
export const getPincodes = (params) => api.get('/pincodes', { params }).then(r => r.data);
export const getPincodeDetails = (pincode) => api.get(`/pincode/${pincode}`).then(r => r.data);
export const searchSuggestions = (q) => api.get('/search', { params: { q } }).then(r => r.data);
export const getExportUrl = (state) => `/api/export${state ? `?state=${encodeURIComponent(state)}` : ''}`;

export default api;
