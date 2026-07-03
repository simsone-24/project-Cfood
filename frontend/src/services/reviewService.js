import api from './api';

export const saveReview = (productId, payload) => api.put(`/customer/products/${productId}/review`, payload);
export const deleteReview = (productId) => api.delete(`/customer/products/${productId}/review`);
