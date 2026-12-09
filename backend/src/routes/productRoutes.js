const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deactivateProduct,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getProducts).post(authorize('admin', 'staff'), createProduct);
router
  .route('/:id')
  .get(getProductById)
  .put(authorize('admin'), updateProduct)
  .delete(authorize('admin'), deactivateProduct);

module.exports = router;
