const express = require('express');
const { body } = require('express-validator');
const {
  applyForJob,
  getMyApplications,
  getJobApplications,
  getRecruiterApplications,
  updateApplicationStatus,
  downloadApplicationResume,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('jobseeker'),
  uploadResume.single('resume'),
  applyForJob
);

router.get('/my', protect, authorize('jobseeker'), getMyApplications);
router.get('/recruiter', protect, authorize('recruiter'), getRecruiterApplications);
router.get('/job/:jobId', protect, authorize('recruiter', 'admin'), getJobApplications);
router.get('/:id/resume', protect, downloadApplicationResume);

router.put(
  '/:id/status',
  protect,
  authorize('recruiter', 'admin'),
  [
    body('status')
      .isIn(['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'])
      .withMessage('Invalid application status'),
  ],
  validateRequest,
  updateApplicationStatus
);

module.exports = router;
