const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Company = require('../models/Company');
const SavedJob = require('../models/SavedJob');

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalJobSeekers,
      totalRecruiters,
      totalCompanies,
      totalJobs,
      pendingJobs,
      approvedJobs,
      rejectedJobs,
      totalApplications,
      recentUsers,
      recentJobs,
      applicationBreakdown,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'jobseeker' }),
      User.countDocuments({ role: 'recruiter' }),
      Company.countDocuments(),
      Job.countDocuments(),
      Job.countDocuments({ status: 'pending' }),
      Job.countDocuments({ status: 'approved' }),
      Job.countDocuments({ status: 'rejected' }),
      Application.countDocuments(),
      User.find().select('-password').sort({ createdAt: -1 }).limit(5),
      Job.find().populate('company', 'companyName logo').sort({ createdAt: -1 }).limit(6),
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalJobSeekers,
        totalRecruiters,
        totalCompanies,
        totalJobs,
        pendingJobs,
        approvedJobs,
        rejectedJobs,
        totalApplications,
      },
      applicationBreakdown: applicationBreakdown.reduce((acc, cur) => {
        acc[cur._id] = cur.count;
        return acc;
      }, {}),
      recentUsers,
      recentJobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users for admin management
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAdminUsers = async (req, res, next) => {
  try {
    const { role, status, search, page = 1, limit = 15 } = req.query;
    const query = {};

    if (role && role !== 'all') query.role = role;
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }, { location: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      users,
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

// @desc    Toggle or set user active status
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
const updateUserStatus = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own admin account.',
      });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'suspended'} successfully.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user and related data
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account.',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'recruiter') {
      const recruiterJobs = await Job.find({ recruiterId: user._id }).select('_id');
      const jobIds = recruiterJobs.map((j) => j._id);
      await Promise.all([
        Application.deleteMany({ jobId: { $in: jobIds } }),
        SavedJob.deleteMany({ jobId: { $in: jobIds } }),
        Job.deleteMany({ recruiterId: user._id }),
        Company.deleteMany({ recruiterId: user._id }),
      ]);
    } else if (user.role === 'jobseeker') {
      await Promise.all([
        Application.deleteMany({ applicantId: user._id }),
        SavedJob.deleteMany({ userId: user._id }),
      ]);
    }

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User and associated records deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs for admin moderation
// @route   GET /api/admin/jobs
// @access  Private (Admin)
const getAdminJobs = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 15 } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { companyName: regex }, { location: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('company', 'companyName logo')
        .populate('recruiterId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(query),
    ]);

    res.json({
      success: true,
      jobs,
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

// @desc    Approve or reject a job posting
// @route   PUT /api/admin/jobs/:id/status
// @access  Private (Admin)
const updateJobStatus = async (req, res, next) => {
  try {
    const { status, isFeatured } = req.body;
    const allowed = ['pending', 'approved', 'rejected'];

    if (status && !allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job status. Must be pending, approved, or rejected.',
      });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found.' });
    }

    if (status) job.status = status;
    if (typeof isFeatured === 'boolean') job.isFeatured = isFeatured;

    await job.save();
    const updated = await Job.findById(job._id)
      .populate('company', 'companyName logo')
      .populate('recruiterId', 'name email');

    res.json({
      success: true,
      message: `Job status updated to ${job.status}.`,
      job: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Monitor all applications across the platform
// @route   GET /api/admin/applications
// @access  Private (Admin)
const getAllApplications = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 15 } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('applicantId', 'name email')
        .populate('recruiterId', 'name email')
        .populate('jobId', 'title companyName location')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Application.countDocuments(query),
    ]);

    res.json({
      success: true,
      applications,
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

module.exports = {
  getDashboardStats,
  getAdminUsers,
  updateUserStatus,
  deleteUser,
  getAdminJobs,
  updateJobStatus,
  getAllApplications,
};
