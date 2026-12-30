const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getUserProfile,
  updateUserProfile,
  resetPassword,
  sendOtp,
  verifyOtp
} = require('../Controllers/AuthController');

const { verifyToken } = require('../Middleware/Auth');

// ✅ Auth
router.post('/register', register);
router.post('/login', login);
router.get('/profile', verifyToken, getUserProfile);
router.put('/profile/update', verifyToken, updateUserProfile);
router.post('/reset-password', resetPassword);

// ✅ OTP
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);

module.exports = router;
