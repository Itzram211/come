const express = require('express');
const {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  unregisterFromEvent
} = require('../controllers/eventController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadEventImage } = require('../middleware/upload');

const router = express.Router();

// Public routes
router.get('/', getAllEvents);
router.get('/:id', getEventById);

// Protected routes
router.use(authenticate);

// Event registration
router.post('/:id/register', registerForEvent);
router.post('/:id/unregister', unregisterFromEvent);

// Admin only routes
router.post('/', authorize('admin'), uploadEventImage.single('image'), createEvent);
router.put('/:id', authorize('admin'), uploadEventImage.single('image'), updateEvent);
router.delete('/:id', authorize('admin'), deleteEvent);

module.exports = router;