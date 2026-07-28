const express = require('express');
const { signup, signin, logout } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public Authentication Endpoints
router.post('/signup', signup);
router.post('/signin', signin);

// Protected Logout Endpoint
router.post('/logout', protect, logout);

module.exports = router;
