const express = require('express');
const {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews
} = require('../controllers/newsController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadNewsImage } = require('../middleware/upload');

const router = express.Router();

// Public routes
router.get('/', getAllNews);
router.get('/:id', getNewsById);

// Protected routes (Admin only)
router.use(authenticate);
router.post('/', authorize('admin'), uploadNewsImage.single('image'), createNews);
router.put('/:id', authorize('admin'), uploadNewsImage.single('image'), updateNews);
router.delete('/:id', authorize('admin'), deleteNews);

module.exports = router;