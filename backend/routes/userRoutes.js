const express = require('express');
const {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadProfileFiles } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/profile', protect, getUserProfile);
router.put(
  '/profile',
  protect,
  uploadProfileFiles.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'resume', maxCount: 1 },
  ]),
  updateUserProfile
);
router.get('/', protect, authorize('admin'), getAllUsers);

module.exports = router;
