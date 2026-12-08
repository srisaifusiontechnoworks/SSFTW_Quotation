const express = require('express');
const router = express.Router();
const {
  getSalespersons,
  createSalesperson,
  updateSalesperson,
} = require('../controllers/salespersonController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getSalespersons).post(authorize('admin'), createSalesperson);
router.route('/:id').put(authorize('admin'), updateSalesperson);

module.exports = router;
