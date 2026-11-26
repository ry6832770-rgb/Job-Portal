const express = require('express');
const { body } = require('express-validator');
const {
  createCompany,
  getCompanies,
  getMyCompany,
  getCompanyById,
  updateCompany,
} = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadImage } = require('../middleware/uploadMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getCompanies);
router.get('/my', protect, authorize('recruiter', 'admin'), getMyCompany);
router.get('/:id', getCompanyById);

router.post(
  '/',
  protect,
  authorize('recruiter', 'admin'),
  uploadImage.single('logo'),
  [
    body('companyName').trim().notEmpty().withMessage('Company name is required'),
    body('description').trim().notEmpty().withMessage('Company description is required'),
    body('location').trim().notEmpty().withMessage('Company location is required'),
  ],
  validateRequest,
  createCompany
);

router.put(
  '/:id',
  protect,
  authorize('recruiter', 'admin'),
  uploadImage.single('logo'),
  updateCompany
);

module.exports = router;
