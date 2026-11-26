const express = require('express');
const {
  getDashboardStats,
  getAdminUsers,
  updateUserStatus,
  deleteUser,
  getAdminJobs,
  updateJobStatus,
  getAllApplications,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAdminUsers);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/jobs', getAdminJobs);
router.put('/jobs/:id/status', updateJobStatus);
router.get('/applications', getAllApplications);

module.exports = router;
