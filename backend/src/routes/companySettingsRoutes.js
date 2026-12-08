const express = require('express');
const router = express.Router();
const {
  getCompanySettings,
  updateCompanySettings,
} = require('../controllers/companySettingsController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getCompanySettings).put(authorize('admin'), updateCompanySettings);

module.exports = router;
