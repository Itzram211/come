const express = require('express');
const { getAllResources, downloadResource, uploadResource, deleteResource } = require('../controllers/resourceController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadResource: uploadMiddleware } = require('../middleware/upload');

const router = express.Router();

router.get('/', getAllResources);
router.get('/:id/download', downloadResource);

// Protected routes
router.use(authenticate);
router.post('/', authorize('admin'), uploadMiddleware.single('file'), uploadResource);
router.delete('/:id', authorize('admin'), deleteResource);

module.exports = router;