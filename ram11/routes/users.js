const express = require('express');
const { getAllUsers, getUserById, updateUser, deleteUser, updateUserCategory } = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('admin'), getAllUsers);
router.get('/:id', authorize('admin'), getUserById);
router.put('/:id', authorize('admin'), updateUser);
router.delete('/:id', authorize('admin'), deleteUser);
router.patch('/:id/category', authorize('admin'), updateUserCategory);

module.exports = router;