import api from './api';

export const getCart = () => api.get('/customer/cart');
export const addToCart = (payload) => api.post('/customer/cart', payload);
export const updateCartItem = (id, payload) => api.put(`/customer/cart/${id}`, payload);
export const removeCartItem = (id) => api.delete(`/customer/cart/${id}`);
export const clearCart = () => api.delete('/customer/cart');
