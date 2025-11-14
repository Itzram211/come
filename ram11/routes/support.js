const express = require('express');
const {
  getBankDetails,
  updateBankDetails,
  getSupportStats
} = require('../controllers/supportController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Public route
router.get('/bank-details', getBankDetails);

// Protected routes
router.use(authenticate);
router.get('/stats', getSupportStats);
router.put('/bank-details', authorize('admin'), updateBankDetails);

module.exports = router;