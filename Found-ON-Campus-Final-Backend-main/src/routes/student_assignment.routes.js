const express = require('express');
const router = express.Router();
const studentAssignmentController = require('../controllers/student_assignment.controller');
const authMiddleware = require('../middleware/auth.middleware');
const multer = require('multer');
const path = require('path');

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
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'text/plain',
      'application/json',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, Word, Images, and Text files are allowed'), false);
    }
  }
});

router.get('/', authMiddleware, studentAssignmentController.getAssignments);
router.post('/analyze', authMiddleware, upload.single('pdf'), studentAssignmentController.analyzeAssignment);
router.post('/save-and-schedule', authMiddleware, studentAssignmentController.saveAndSchedule);
router.put('/:id/status', authMiddleware, studentAssignmentController.updateStatus);
router.delete('/:id', authMiddleware, studentAssignmentController.deleteAssignment);

module.exports = router;
