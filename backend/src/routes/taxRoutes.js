const express = require('express');
const router = express.Router();
const { getTaxes, createTax, updateTax } = require('../controllers/taxController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getTaxes).post(authorize('admin'), createTax);
router.route('/:id').put(authorize('admin'), updateTax);

module.exports = router;
