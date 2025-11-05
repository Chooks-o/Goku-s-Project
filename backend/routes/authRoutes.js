const express = require('express');
const {
  login,
  register,
  getMe,
  updateProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);
router.post('/register', protect, register); // Only admins can register new users
router.get('/me', protect, getMe); // ADD THIS LINE - was missing!
router.put('/profile', protect, updateProfile);

module.exports = router;
