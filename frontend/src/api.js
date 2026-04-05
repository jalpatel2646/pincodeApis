const API_BASE = 'http://localhost:3000';

export const api = {
  getStates: () => fetch(`${API_BASE}/api/states`).then(r => r.json()),
  getDistricts: (state) => fetch(`${API_BASE}/api/states/${encodeURIComponent(state)}/districts`).then(r => r.json()),
  getTaluks: (state, district) => fetch(`${API_BASE}/api/states/${encodeURIComponent(state)}/districts/${encodeURIComponent(district)}/taluks`).then(r => r.json()),
  getPincodes: (params) => fetch(`${API_BASE}/api/pincodes?${new URLSearchParams(params)}`).then(r => r.json()),
  getPincodeDetails: (pincode) => fetch(`${API_BASE}/api/pincode/${pincode}`).then(r => r.json()),
  search: (q) => fetch(`${API_BASE}/api/search?q=${encodeURIComponent(q)}`).then(r => r.json()),
  getStats: () => fetch(`${API_BASE}/api/stats`).then(r => r.json()),
  getStateDistribution: () => fetch(`${API_BASE}/api/stats/state-distribution`).then(r => r.json()),
  getDeliveryDistribution: () => fetch(`${API_BASE}/api/stats/delivery-distribution`).then(r => r.json()),
  getExportUrl: (state) => `${API_BASE}/api/export${state ? `?state=${encodeURIComponent(state)}` : ''}`,
};
