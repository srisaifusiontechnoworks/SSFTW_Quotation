const express = require('express');
const router = express.Router();
const {
  getNextQuotationId,
  getDashboardStats,
  getQuotations,
  getQuotationById,
  createDraft,
  updateDraft,
  updateFinalizedQuotation,
  finalizeQuotation,
  duplicateQuotation,
  cancelQuotation,
  downloadPdf,
  downloadExcel,
} = require('../controllers/quotationController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/next-id', getNextQuotationId);
router.get('/dashboard-stats', getDashboardStats);
router.get('/', getQuotations);
router.post('/draft', createDraft);
router.get('/:id', getQuotationById);
router.put('/:id/draft', updateDraft);
router.put('/:id/finalized', updateFinalizedQuotation);
router.post('/:id/finalize', finalizeQuotation);
router.post('/:id/duplicate', duplicateQuotation);
router.post('/:id/cancel', cancelQuotation);
router.get('/:id/pdf', downloadPdf);
router.get('/:id/excel', downloadExcel);

module.exports = router;
