const express = require('express');
const router = express.Router();
const {
  getPreparedByPersons,
  createPreparedByPerson,
  updatePreparedByPerson,
} = require('../controllers/preparedByController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getPreparedByPersons).post(authorize('admin'), createPreparedByPerson);
router.route('/:id').put(authorize('admin'), updatePreparedByPerson);

module.exports = router;
