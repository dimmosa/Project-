const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const lostFoundController = require('../controllers/lostfound.controller');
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
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.get('/', authMiddleware, lostFoundController.getAllItems);
router.post('/', authMiddleware, upload.single('image'), lostFoundController.createItem);
router.put('/:id', authMiddleware, upload.single('image'), lostFoundController.updateItem);
router.delete('/:id', authMiddleware, lostFoundController.deleteItem);

module.exports = router;
