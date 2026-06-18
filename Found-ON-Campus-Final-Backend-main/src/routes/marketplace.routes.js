const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const marketplaceController = require('../controllers/marketplace.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images are allowed!'));
  }
});

// @route   GET /api/marketplace
// @desc    Get all marketplace items
router.get('/', authMiddleware, marketplaceController.getAllItems);

// @route   POST /api/marketplace
// @desc    Create a new listing
router.post('/', authMiddleware, upload.single('image'), marketplaceController.createItem);

// @route   PUT /api/marketplace/:id
// @desc    Update a listing
router.put('/:id', authMiddleware, upload.single('image'), marketplaceController.updateItem);

// @route   DELETE /api/marketplace/:id
// @desc    Delete a listing
router.delete('/:id', authMiddleware, marketplaceController.deleteItem);

module.exports = router;
