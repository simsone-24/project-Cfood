import api from './api';

export const updateProfile = (payload) => api.put('/customer/profile', payload);
export const changePassword = (payload) => api.put('/customer/profile/password', payload);
