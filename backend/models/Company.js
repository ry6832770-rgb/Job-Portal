const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [120, 'Company name cannot exceed 120 characters'],
  },
  description: {
    type: String,
    required: [true, 'Company description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  website: {
    type: String,
    trim: true,
    default: '',
  },
  location: {
    type: String,
    required: [true, 'Company location is required'],
    trim: true,
  },
  industry: {
    type: String,
    trim: true,
    default: 'Technology',
  },
  companySize: {
    type: String,
    trim: true,
    default: '11-50 employees',
  },
  logo: {
    type: String,
    default: '',
  },
  recruiterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Company', companySchema);
