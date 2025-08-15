const express = require('express');
const router = express.Router();
const { 
  getUsers, 
  getUserById, 
  getUserContacts,
  searchUsers 
} = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

// All routes are protected
router.use(protect);

router.get('/', getUsers);
router.get('/contacts', getUserContacts);
router.get('/search', searchUsers);
router.get('/:id', getUserById);

module.exports = router;