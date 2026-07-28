const express = require('express');
const {
  getProfile,
  updateProfile,
  updateEmail,
  updatePassword,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All user profile APIs require valid JWT authorization via protect middleware
router.use(protect);

// View and update general profile information
router.route('/profile')
  .get(getProfile)
  .put(updateProfile);

// Update user email address
router.put('/email', updateEmail);

// Update user password (optional feature implemented)
router.put('/password', updatePassword);

module.exports = router;
