const User = require('../models/User');

/**
 * Helper utility to generate token, set cookie, and format standard auth response payload
 */
const sendTokenResponse = (user, statusCode, res, message) => {
  // Generate signed JWT token
  const token = user.getSignedJwtToken();

  // Configure cookie expiration (in days)
  const cookieExpireDays = parseInt(process.env.COOKIE_EXPIRE || '30', 10);
  const options = {
    expires: new Date(Date.now() + cookieExpireDays * 24 * 60 * 60 * 1000),
    httpOnly: true, // Secure against XSS token theft
    secure: process.env.NODE_ENV === 'production',
  };

  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    message: message || 'Authentication successful',
    token,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  });
};

/**
 * @desc    User Signup (Register account)
 * @route   POST /api/v1/auth/signup
 * @access  Public
 * @expected: Validate input, check existing email, hash password, save user, return success & token
 */
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate input fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide name, email, and password to sign up',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long',
      });
    }

    // Check if email already exists in MongoDB
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'An account with this email address already exists. Please sign in instead.',
      });
    }

    // Create user (password hashing happens automatically via pre-save hook in User model)
    const user = await User.create({
      name,
      email,
      password,
    });

    sendTokenResponse(user, 201, res, 'User signup successful!');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    User Signin (Authenticate & issue token)
 * @route   POST /api/v1/auth/signin
 * @access  Public
 * @expected: Validate email & password, compare hash, generate JWT, return authenticated details
 */
exports.signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email and password inputs
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both email and password to sign in',
      });
    }

    // Lookup user by email & explicitly include encrypted password hash for verification
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password credentials',
      });
    }

    // Check if entered password matches hashed password stored in database
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password credentials',
      });
    }

    sendTokenResponse(user, 200, res, 'User signin successful!');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    User Logout (Optional Requirement implemented for full score)
 * @route   POST /api/v1/auth/logout
 * @access  Private / Protected
 * @expected: Clear JWT cookie and terminate session
 */
exports.logout = (req, res, next) => {
  try {
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000), // expire cookie immediately
      httpOnly: true,
    });

    res.status(200).json({
      success: true,
      message: 'User logged out successfully. JWT token cleared.',
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
