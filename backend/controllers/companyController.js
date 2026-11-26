const Company = require('../models/Company');
const Job = require('../models/Job');

// @desc    Create a company profile
// @route   POST /api/companies
// @access  Private (Recruiter, Admin)
const createCompany = async (req, res, next) => {
  try {
    const { companyName, description, website, location, industry, companySize } = req.body;

    if (req.user.role === 'recruiter') {
      const existing = await Company.findOne({ recruiterId: req.user._id });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'You already have a company profile. Please update it instead.',
        });
      }
    }

    const logoPath = req.file ? `/uploads/images/${req.file.filename}` : '';

    const company = await Company.create({
      companyName,
      description,
      website: website || '',
      location,
      industry: industry || 'Technology',
      companySize: companySize || '11-50 employees',
      logo: logoPath,
      recruiterId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Company profile created successfully.',
      company,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all companies with open approved job counts
// @route   GET /api/companies
// @access  Public
const getCompanies = async (req, res, next) => {
  try {
    const { search, limit = 20 } = req.query;
    const query = {};
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ companyName: regex }, { location: regex }, { industry: regex }];
    }

    const companies = await Company.find(query)
      .sort({ createdAt: -1 })
      .limit(Math.min(50, parseInt(limit, 10) || 20))
      .lean();

    const companyIds = companies.map((c) => c._id);
    const jobCounts = await Job.aggregate([
      { $match: { company: { $in: companyIds }, status: 'approved' } },
      { $group: { _id: '$company', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(jobCounts.map((item) => [item._id.toString(), item.count]));
    const enriched = companies.map((c) => ({
      ...c,
      openJobsCount: countMap.get(c._id.toString()) || 0,
    }));

    res.json({
      success: true,
      companies: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in recruiter's company profile
// @route   GET /api/companies/my
// @access  Private (Recruiter)
const getMyCompany = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiterId: req.user._id });
    res.json({
      success: true,
      company: company || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single company and its approved jobs
// @route   GET /api/companies/:id
// @access  Public
const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found.' });
    }

    const jobs = await Job.find({ company: company._id, status: 'approved' })
      .populate('company', 'companyName logo location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      company,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update company profile
// @route   PUT /api/companies/:id
// @access  Private (Recruiter owner, Admin)
const updateCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found.' });
    }

    if (req.user.role !== 'admin' && company.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this company.',
      });
    }

    const fields = ['companyName', 'description', 'website', 'location', 'industry', 'companySize'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    });

    if (req.file) {
      company.logo = `/uploads/images/${req.file.filename}`;
    }

    await company.save();

    // Sync cached companyName on recruiter's jobs
    if (req.body.companyName) {
      await Job.updateMany({ company: company._id }, { companyName: company.companyName });
    }

    res.json({
      success: true,
      message: 'Company profile updated successfully.',
      company,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCompany,
  getCompanies,
  getMyCompany,
  getCompanyById,
  updateCompany,
};
