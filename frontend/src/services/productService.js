import api from './api';

export const fetchProducts = (params) => api.get('/customer/products', { params });
export const fetchProductById = (id) => api.get(`/customer/products/${id}`);
export const searchProducts = (q) => api.get('/customer/products/search', { params: { q } });
export const fetchCategories = () => api.get('/customer/categories');
