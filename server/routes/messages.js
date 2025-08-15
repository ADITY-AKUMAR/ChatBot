const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { 
  sendMessage, 
  getMessages, 
  markMessagesAsRead,
  deleteMessage,
  uploadFile
} = require('../controllers/messageController');
const { protect } = require('../middlewares/authMiddleware');

// Configure multer storage
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// All routes are protected
router.use(protect);

router.post('/', sendMessage);
router.post('/upload', upload.single('file'), uploadFile);
router.get('/:userId', getMessages);
router.put('/read/:userId', markMessagesAsRead);
router.delete('/:messageId', deleteMessage);

module.exports = router;