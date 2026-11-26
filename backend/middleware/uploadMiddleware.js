const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const resumesDir = path.join(__dirname, '..', 'uploads', 'resumes');
const imagesDir = path.join(__dirname, '..', 'uploads', 'images');
ensureDir(resumesDir);
ensureDir(imagesDir);

const sanitizeFilename = (originalName) => {
  const base = path.basename(originalName, path.extname(originalName))
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const ext = path.extname(originalName).toLowerCase();
  return `${base || 'file'}-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
};

const isPdfFile = (file) => {
  const ext = path.extname(file.originalname).toLowerCase();
  return ext === '.pdf' && file.mimetype === 'application/pdf';
};

const isSafeImageFile = (file) => {
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  return allowedExts.includes(ext) && allowedMimes.includes(file.mimetype);
};

const resumeStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, resumesDir),
  filename: (_req, file, cb) => cb(null, sanitizeFilename(file.originalname)),
});

const imageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, imagesDir),
  filename: (_req, file, cb) => cb(null, sanitizeFilename(file.originalname)),
});

const profileStorage = multer.diskStorage({
  destination: (_req, file, cb) => {
    if (file.fieldname === 'resume') {
      return cb(null, resumesDir);
    }
    return cb(null, imagesDir);
  },
  filename: (_req, file, cb) => cb(null, sanitizeFilename(file.originalname)),
});

const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (isPdfFile(file)) {
      return cb(null, true);
    }
    cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Only PDF files are allowed for resumes'));
  },
});

const uploadImage = multer({
  storage: imageStorage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (isSafeImageFile(file)) {
      return cb(null, true);
    }
    cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Only JPG, JPEG, PNG, and WEBP images are allowed'));
  },
});

const uploadProfileFiles = multer({
  storage: profileStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.fieldname === 'resume') {
      if (isPdfFile(file)) return cb(null, true);
      return cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Resume must be a PDF file'));
    }
    if (file.fieldname === 'profileImage') {
      if (isSafeImageFile(file)) return cb(null, true);
      return cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Profile image must be JPG, PNG, or WEBP'));
    }
    cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Unexpected file field'));
  },
});

module.exports = {
  uploadResume,
  uploadImage,
  uploadProfileFiles,
};
