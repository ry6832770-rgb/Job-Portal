const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [120, 'Job title cannot exceed 120 characters'],
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: [true, 'Company reference is required'],
  },
  companyName: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    trim: true,
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
  },
  salary: {
    type: Number,
    required: [true, 'Salary is required'],
    min: [0, 'Salary must be a positive number'],
  },
  salaryMax: {
    type: Number,
    min: [0, 'Maximum salary must be a positive number'],
  },
  category: {
    type: String,
    required: [true, 'Job category is required'],
    trim: true,
  },
  experience: {
    type: String,
    required: [true, 'Experience level is required'],
    enum: ['Entry Level', '1-3 Years', '3-5 Years', '5+ Years', 'Lead / Manager'],
  },
  employmentType: {
    type: String,
    required: [true, 'Employment type is required'],
    enum: ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote'],
  },
  skills: {
    type: [String],
    default: [],
  },
  recruiterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

jobSchema.index({ title: 'text', description: 'text', location: 'text', companyName: 'text' });

module.exports = mongoose.model('Job', jobSchema);
