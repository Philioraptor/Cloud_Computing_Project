const multer = require('multer');
const path = require('path');

// Use memory storage to directly process and stream to Cloudinary/Google Gemini
const storage = multer.memoryStorage();

// Accept only PDF and TXT
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mimetype = file.mimetype;

  if (
    ext === '.pdf' ||
    ext === '.txt' ||
    mimetype === 'application/pdf' ||
    mimetype === 'text/plain'
  ) {
    cb(null, true);
  } else {
    const error = new Error('Unsupported file format. Only PDF and TXT are allowed.');
    error.statusCode = 400;
    cb(error, false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

module.exports = upload;
