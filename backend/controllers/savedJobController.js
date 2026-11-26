const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');

// @desc    Save a job for the current job seeker
// @route   POST /api/saved-jobs/:jobId
// @access  Private (Job Seeker)
const saveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job || job.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Job posting not found.' });
    }

    const existing = await SavedJob.findOne({ userId: req.user._id, jobId });
    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Job is already in your saved list.',
        savedJob: existing,
      });
    }

    const savedJob = await SavedJob.create({
      userId: req.user._id,
      jobId,
    });

    res.status(201).json({
      success: true,
      message: 'Job saved to favorites.',
      savedJob,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get saved jobs for current user
// @route   GET /api/saved-jobs
// @access  Private (Job Seeker)
const getSavedJobs = async (req, res, next) => {
  try {
    const savedJobs = await SavedJob.find({ userId: req.user._id })
      .populate({
        path: 'jobId',
        populate: { path: 'company', select: 'companyName logo location' },
      })
      .sort({ createdAt: -1 });

    // Filter out entries where the job was deleted
    const activeSaved = savedJobs.filter((item) => item.jobId !== null);

    res.json({
      success: true,
      savedJobs: activeSaved,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a job from saved jobs
// @route   DELETE /api/saved-jobs/:jobId
// @access  Private (Job Seeker)
const removeSavedJob = async (req, res, next) => {
  try {
    const deleted = await SavedJob.findOneAndDelete({
      userId: req.user._id,
      jobId: req.params.jobId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Saved job entry not found.',
      });
    }

    res.json({
      success: true,
      message: 'Job removed from saved list.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { saveJob, getSavedJobs, removeSavedJob };
