import api from './api';

export const placeOrder = (payload) => api.post('/customer/orders', payload);
export const getOrders = () => api.get('/customer/orders');
export const getOrderById = (id) => api.get(`/customer/orders/${id}`);
export const cancelOrder = (id) => api.put(`/customer/orders/${id}/cancel`);
