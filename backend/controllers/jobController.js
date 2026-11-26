const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');

// @desc    Get all jobs with search, filtering, and pagination
// @route   GET /api/jobs
// @access  Public (optional auth for recruiter/admin/saved state)
const getJobs = async (req, res, next) => {
  try {
    const {
      search,
      location,
      category,
      experience,
      employmentType,
      minSalary,
      maxSalary,
      featured,
      companyId,
      mine,
      status,
      sort = 'newest',
      page = 1,
      limit = 9,
    } = req.query;

    const query = {};

    const isAdmin = req.user && req.user.role === 'admin';
    const isRecruiterMine = req.user && req.user.role === 'recruiter' && mine === 'true';

    if (isRecruiterMine) {
      query.recruiterId = req.user._id;
      if (status && status !== 'all') {
        query.status = status;
      }
    } else if (isAdmin && status) {
      if (status !== 'all') {
        query.status = status;
      }
    } else {
      query.status = 'approved';
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: regex },
        { companyName: regex },
        { description: regex },
        { location: regex },
        { category: regex },
        { skills: { $in: [regex] } },
      ];
    }

    if (location && location.trim()) {
      query.location = new RegExp(location.trim(), 'i');
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (experience && experience !== 'All') {
      query.experience = experience;
    }

    if (employmentType && employmentType !== 'All') {
      query.employmentType = employmentType;
    }

    if (companyId) {
      query.company = companyId;
    }

    if (featured === 'true') {
      query.isFeatured = true;
    }

    if (minSalary || maxSalary) {
      query.salary = {};
      if (minSalary) query.salary.$gte = Number(minSalary);
      if (maxSalary) query.salary.$lte = Number(maxSalary);
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      salary_high: { salary: -1 },
      salary_low: { salary: 1 },
    };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('company', 'companyName logo location industry website')
        .populate('recruiterId', 'name email')
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Job.countDocuments(query),
    ]);

    // Attach applicant counts for recruiter/admin views, or saved status for jobseekers
    let enrichedJobs = jobs;

    if (isRecruiterMine || isAdmin) {
      const jobIds = jobs.map((j) => j._id);
      const counts = await Application.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        { $group: { _id: '$jobId', count: { $sum: 1 } } },
      ]);
      const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
      enrichedJobs = jobs.map((j) => ({
        ...j,
        applicantsCount: countMap.get(j._id.toString()) || 0,
      }));
    } else if (req.user && req.user.role === 'jobseeker') {
      const jobIds = jobs.map((j) => j._id);
      const [saved, applied] = await Promise.all([
        SavedJob.find({ userId: req.user._id, jobId: { $in: jobIds } }).select('jobId').lean(),
        Application.find({ applicantId: req.user._id, jobId: { $in: jobIds } }).select('jobId').lean(),
      ]);
      const savedSet = new Set(saved.map((s) => s.jobId.toString()));
      const appliedSet = new Set(applied.map((a) => a.jobId.toString()));
      enrichedJobs = jobs.map((j) => ({
        ...j,
        isSaved: savedSet.has(j._id.toString()),
        hasApplied: appliedSet.has(j._id.toString()),
      }));
    }

    res.json({
      success: true,
      jobs: enrichedJobs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get job category summary counts
// @route   GET /api/jobs/categories
// @access  Public
const getJobCategories = async (_req, res, next) => {
  try {
    const categories = await Job.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      success: true,
      categories: categories.map((c) => ({ name: c._id, count: c.count })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public (non-approved visible only to owner/admin)
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('company', 'companyName description website location industry companySize logo')
      .populate('recruiterId', 'name email profileImage');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    const isOwner = req.user && job.recruiterId && job.recruiterId._id.toString() === req.user._id.toString();
    const isAdmin = req.user && req.user.role === 'admin';

    if (job.status !== 'approved' && !isOwner && !isAdmin) {
      return res.status(404).json({
        success: false,
        message: 'Job posting is not currently available.',
      });
    }

    let isSaved = false;
    let hasApplied = false;

    if (req.user && req.user.role === 'jobseeker') {
      const [savedDoc, appDoc] = await Promise.all([
        SavedJob.findOne({ userId: req.user._id, jobId: job._id }),
        Application.findOne({ applicantId: req.user._id, jobId: job._id }),
      ]);
      isSaved = Boolean(savedDoc);
      hasApplied = Boolean(appDoc);
    }

    const applicantsCount = await Application.countDocuments({ jobId: job._id });

    const relatedJobs = await Job.find({
      _id: { $ne: job._id },
      category: job.category,
      status: 'approved',
    })
      .populate('company', 'companyName logo location')
      .limit(3)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      job: {
        ...job.toObject(),
        isSaved,
        hasApplied,
        applicantsCount,
      },
      relatedJobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (Recruiter, Admin)
const createJob = async (req, res, next) => {
  try {
    const {
      title,
      company: companyId,
      companyName,
      description,
      location,
      salary,
      salaryMax,
      category,
      experience,
      employmentType,
      skills,
    } = req.body;

    let companyDoc = null;

    if (companyId) {
      companyDoc = await Company.findById(companyId);
      if (!companyDoc) {
        return res.status(404).json({ success: false, message: 'Selected company not found.' });
      }
      if (req.user.role !== 'admin' && companyDoc.recruiterId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'You can only post jobs for your own company.' });
      }
    } else {
      companyDoc = await Company.findOne({ recruiterId: req.user._id });
      if (!companyDoc && companyName) {
        companyDoc = await Company.create({
          companyName,
          description: `${companyName} is hiring talented professionals.`,
          location: location || 'Remote',
          recruiterId: req.user._id,
        });
      }
    }

    if (!companyDoc) {
      return res.status(400).json({
        success: false,
        message: 'Please create your company profile before posting a job.',
      });
    }

    const normalizedSkills = Array.isArray(skills)
      ? skills.map((s) => s.trim()).filter(Boolean)
      : typeof skills === 'string'
        ? skills.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

    const job = await Job.create({
      title,
      company: companyDoc._id,
      companyName: companyDoc.companyName,
      description,
      location,
      salary: Number(salary),
      salaryMax: salaryMax ? Number(salaryMax) : undefined,
      category,
      experience,
      employmentType,
      skills: normalizedSkills,
      recruiterId: req.user._id,
      status: req.user.role === 'admin' ? 'approved' : 'pending',
    });

    const populatedJob = await Job.findById(job._id).populate('company', 'companyName logo location');

    res.status(201).json({
      success: true,
      message:
        req.user.role === 'admin'
          ? 'Job posted and published successfully.'
          : 'Job posted successfully and submitted for admin approval.',
      job: populatedJob,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job posting
// @route   PUT /api/jobs/:id
// @access  Private (Recruiter owner, Admin)
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found.' });
    }

    if (req.user.role !== 'admin' && job.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this job posting.',
      });
    }

    const updatableFields = [
      'title',
      'description',
      'location',
      'salary',
      'salaryMax',
      'category',
      'experience',
      'employmentType',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = field === 'salary' || field === 'salaryMax' ? Number(req.body[field]) : req.body[field];
      }
    });

    if (req.body.skills !== undefined) {
      job.skills = Array.isArray(req.body.skills)
        ? req.body.skills.map((s) => s.trim()).filter(Boolean)
        : typeof req.body.skills === 'string'
          ? req.body.skills.split(',').map((s) => s.trim()).filter(Boolean)
          : [];
    }

    if (req.user.role === 'recruiter' && job.status === 'rejected') {
      job.status = 'pending';
    }

    await job.save();
    const updatedJob = await Job.findById(job._id).populate('company', 'companyName logo location');

    res.json({
      success: true,
      message: 'Job posting updated successfully.',
      job: updatedJob,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job posting
// @route   DELETE /api/jobs/:id
// @access  Private (Recruiter owner, Admin)
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found.' });
    }

    if (req.user.role !== 'admin' && job.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this job posting.',
      });
    }

    await Promise.all([
      Application.deleteMany({ jobId: job._id }),
      SavedJob.deleteMany({ jobId: job._id }),
      job.deleteOne(),
    ]);

    res.json({
      success: true,
      message: 'Job posting deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobCategories,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
};
