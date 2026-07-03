const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
  getProducts,
  getProductById,
  searchProducts,
} = require('../controllers/customer/productController');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/customer/cartController');
const {
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
} = require('../controllers/customer/orderController');
const { saveReview, deleteReview } = require('../controllers/customer/reviewController');
const { updateProfile, changePassword } = require('../controllers/customer/profileController');
const { getCategories } = require('../controllers/customer/categoryController');

const router = express.Router();

router.get('/products', getProducts);
router.get('/products/search', searchProducts);
router.get('/products/:id', getProductById);
router.get('/categories', getCategories);

router.use(authMiddleware);

router.get('/cart', getCart);
router.post('/cart', addToCart);
router.put('/cart/:id', updateCartItem);
router.delete('/cart/:id', removeCartItem);
router.delete('/cart', clearCart);

router.post('/orders', placeOrder);
router.get('/orders', getOrders);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id/cancel', cancelOrder);

router.put('/profile', updateProfile);
router.put('/profile/password', changePassword);
router.put('/products/:productId/review', saveReview);
router.delete('/products/:productId/review', deleteReview);

module.exports = router;
