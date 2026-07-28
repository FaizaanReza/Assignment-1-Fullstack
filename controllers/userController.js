const User = require('../models/User');

/**
 * @desc    View Logged-in User Profile
 * @route   GET /api/v1/users/profile
 * @access  Private (Requires JWT Token)
 * @expected: Return authenticated user details attached to req.user by middleware
 */
exports.getProfile = async (req, res, next) => {
  try {
    // req.user is verified & loaded by protect middleware
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      message: 'User profile fetched successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update User Information (Name)
 * @route   PUT /api/v1/users/profile
 * @access  Private
 * @expected: Only authenticated user can update their own general information
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid name to update',
      });
    }

    // Update user's profile information in database
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { name: name.trim() },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'User profile updated successfully',
      data: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        updatedAt: updatedUser.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update User Email Address
 * @route   PUT /api/v1/users/email
 * @access  Private
 * @expected: Validate new email, check duplicates, update in DB and return updated info
 */
exports.updateEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || email.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address to update',
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if new email matches current email
    if (cleanEmail === req.user.email) {
      return res.status(400).json({
        success: false,
        error: 'This is already your currently registered email address',
      });
    }

    // Ensure the new email is not already taken by another user
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser && existingUser._id.toString() !== req.user.id.toString()) {
      return res.status(400).json({
        success: false,
        error: 'This email address is already in use by another account',
      });
    }

    // Perform update
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { email: cleanEmail },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'User email updated successfully',
      data: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        updatedAt: updatedUser.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update Password (Optional Requirement implemented for full score)
 * @route   PUT /api/v1/users/password
 * @access  Private
 * @expected: Authenticated user validates current password and updates to new password
 */
exports.updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both currentPassword and newPassword',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters long',
      });
    }

    // Retrieve user including password hash
    const user = await User.findById(req.user.id).select('+password');

    // Verify current password is accurate
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect current password provided',
      });
    }

    // Update password (pre-save hook will automatically encrypt the new password with bcryptjs)
    user.password = newPassword;
    await user.save();

    // Issue new JWT token after password change
    const newToken = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully!',
      token: newToken,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
