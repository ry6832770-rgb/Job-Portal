const express = require('express');
const { body } = require('express-validator');
const {
  getJobs,
  getJobCategories,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/categories', getJobCategories);
router.get('/', optionalAuth, getJobs);
router.get('/:id', optionalAuth, getJobById);

router.post(
  '/',
  protect,
  authorize('recruiter', 'admin'),
  [
    body('title').trim().notEmpty().withMessage('Job title is required'),
    body('description').trim().notEmpty().withMessage('Job description is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('salary').isNumeric().withMessage('Salary must be a valid number'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('experience')
      .isIn(['Entry Level', '1-3 Years', '3-5 Years', '5+ Years', 'Lead / Manager'])
      .withMessage('Invalid experience level'),
    body('employmentType')
      .isIn(['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote'])
      .withMessage('Invalid employment type'),
  ],
  validateRequest,
  createJob
);

router.put('/:id', protect, authorize('recruiter', 'admin'), updateJob);
router.delete('/:id', protect, authorize('recruiter', 'admin'), deleteJob);

module.exports = router;
