const express = require('express');
const authMiddleware = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/admin/orderController');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
} = require('../controllers/admin/productController');
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  setUserStatus,
} = require('../controllers/admin/userController');
const {
  getOffers,
  getOfferById,
  createOffer,
  updateOffer,
  deleteOffer,
  assignOfferToProducts,
} = require('../controllers/admin/offerController');
const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/admin/categoryController');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(authMiddleware, adminAuth);

router.get('/orders', getOrders);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id/status', updateOrderStatus);
router.delete('/orders/:id', deleteOrder);

router.get('/products', getProducts);
router.post('/products', createProduct);
router.get('/products/:id', getProductById);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.post('/products/:id/images', upload.array('images', 5), uploadProductImages);

router.get('/users', getUsers);
router.post('/users', createUser);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/status', setUserStatus);

router.get('/offers', getOffers);
router.get('/offers/:id', getOfferById);
router.post('/offers', createOffer);
router.put('/offers/:id', updateOffer);
router.delete('/offers/:id', deleteOffer);
router.post('/offers/:id/products', assignOfferToProducts);

router.get('/categories', getCategories);
router.get('/categories/:id', getCategoryById);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
