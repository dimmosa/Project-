const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const authMiddleware = require('../middleware/auth.middleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `chat-${Date.now()}-${file.originalname || 'voice.webm'}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

router.post('/', authMiddleware, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  // Prefer request host so URLs match the running server (e.g. PORT=5001) and work for voice playback.
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = (typeof forwardedProto === 'string' ? forwardedProto.split(',')[0] : null) || req.protocol;
  const host = req.get('host');
  const base = (process.env.PUBLIC_API_URL || `${proto}://${host}`).replace(/\/$/, '');
  const fileUrl = `${base}/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

module.exports = router;
