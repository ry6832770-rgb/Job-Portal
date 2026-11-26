const multer = require('multer');

const notFound = (req, res, next) => {
  const error = new Error(`Route not found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, _req, res, _next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded file is too large. Max 5MB for PDF resumes and 2MB for images.';
    } else if (err.field && err.field !== 'resume' && err.field !== 'profileImage' && err.field !== 'logo') {
      message = err.field;
    } else {
      message = err.message || 'Invalid file upload.';
    }
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const keys = Object.keys(err.keyPattern || {});
    if (keys.includes('jobId') && keys.includes('applicantId')) {
      message = 'You have already applied for this job.';
    } else if (keys.includes('email')) {
      message = 'An account with this email already exists.';
    } else {
      message = 'Duplicate record already exists.';
    }
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
