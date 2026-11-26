const path = require('path');
const fs = require('fs');
const Application = require('../models/Application');
const Job = require('../models/Job');

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Private (Job Seeker)
const applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter } = req.body;

    if (!jobId) {
      return res.status(400).json({ success: false, message: 'Job ID is required.' });
    }

    const job = await Job.findById(jobId);
    if (!job || job.status !== 'approved') {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found or not accepting applications.',
      });
    }

    const existing = await Application.findOne({
      jobId: job._id,
      applicantId: req.user._id,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }

    let resumePath = '';
    if (req.file) {
      resumePath = `/uploads/resumes/${req.file.filename}`;
    } else if (req.user.resume) {
      resumePath = req.user.resume;
    }

    if (!resumePath) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF resume or add a default resume to your profile.',
      });
    }

    const application = await Application.create({
      jobId: job._id,
      applicantId: req.user._id,
      recruiterId: job.recruiterId,
      resume: resumePath,
      coverLetter: coverLetter || '',
    });

    const populated = await Application.findById(application._id)
      .populate({
        path: 'jobId',
        select: 'title location salary employmentType company companyName',
        populate: { path: 'company', select: 'companyName logo' },
      });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      application: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current job seeker's applications
// @route   GET /api/applications/my
// @access  Private (Job Seeker)
const getMyApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { applicantId: req.user._id };
    if (status && status !== 'all') {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate({
        path: 'jobId',
        select: 'title location salary category employmentType experience company companyName status',
        populate: { path: 'company', select: 'companyName logo location' },
      })
      .sort({ appliedAt: -1 });

    res.json({
      success: true,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applicants for a specific job
// @route   GET /api/applications/job/:jobId
// @access  Private (Recruiter owner, Admin)
const getJobApplications = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found.' });
    }

    if (req.user.role !== 'admin' && job.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view applicants for this job.',
      });
    }

    const applications = await Application.find({ jobId: job._id })
      .populate('applicantId', 'name email phone headline location skills experience profileImage resume')
      .populate('jobId', 'title location employmentType')
      .sort({ appliedAt: -1 });

    res.json({
      success: true,
      job: { _id: job._id, title: job.title },
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications for logged-in recruiter's jobs
// @route   GET /api/applications/recruiter
// @access  Private (Recruiter)
const getRecruiterApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ recruiterId: req.user._id })
      .populate('applicantId', 'name email phone headline location skills experience profileImage')
      .populate('jobId', 'title location employmentType salary')
      .sort({ appliedAt: -1 });

    res.json({
      success: true,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status (reviewed, shortlisted, accepted, rejected)
// @route   PUT /api/applications/:id/status
// @access  Private (Recruiter owner, Admin)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}`,
      });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    if (req.user.role !== 'admin' && application.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this application.',
      });
    }

    application.status = status;
    await application.save();

    const populated = await Application.findById(application._id)
      .populate('applicantId', 'name email phone headline profileImage')
      .populate('jobId', 'title location');

    res.json({
      success: true,
      message: `Application marked as ${status}.`,
      application: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download applicant resume PDF securely
// @route   GET /api/applications/:id/resume
// @access  Private (Recruiter owner, Applicant, Admin)
const downloadApplicationResume = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate('applicantId', 'name');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const isApplicant = application.applicantId._id.toString() === req.user._id.toString();
    const isRecruiter = application.recruiterId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isApplicant && !isRecruiter && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to download this resume.',
      });
    }

    const relativePath = application.resume.replace(/^\/+/, '');
    const absolutePath = path.join(__dirname, '..', relativePath);

    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({
        success: false,
        message: 'Resume file not found on server.',
      });
    }

    const safeName = (application.applicantId.name || 'applicant').replace(/[^a-zA-Z0-9_-]/g, '_');
    res.download(absolutePath, `${safeName}_Resume.pdf`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getJobApplications,
  getRecruiterApplications,
  updateApplicationStatus,
  downloadApplicationResume,
};
