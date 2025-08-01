// utils/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const logger = require('./logger');

// --- Directories ---
const UPLOADS_BASE_DIR = path.join(__dirname, '..', 'public', 'uploads');
const BLOGS_DIR = path.join(UPLOADS_BASE_DIR, 'blogs');
const PRODUCTS_DIR = path.join(UPLOADS_BASE_DIR, 'products'); // <-- NEW DIRECTORY FOR PRODUCTS

// Ensure directories exist
[BLOGS_DIR, PRODUCTS_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    logger.info(`Created upload directory: ${dir}`);
  }
});

// --- Common File Filter ---
const imageFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// --- Storage for Blog Images (existing) ---
const blogStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, BLOGS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileExtension = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + fileExtension);
  }
});
const uploadBlogs = multer({
  storage: blogStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
});

// --- Storage for Product Images (NEW) ---
const productStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, PRODUCTS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const fileExtension = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + fileExtension);
  }
});
const uploadProducts = multer({
  storage: productStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10 MB per file, adjust as needed
});


module.exports = {
  uploadBlogs: uploadBlogs, // For single blog image upload
  uploadProducts: uploadProducts // For multiple product image uploads
};