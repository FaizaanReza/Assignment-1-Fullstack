const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Custom JWT Verification Middleware (`protect`)
 * 1. Reads JWT Token from Authorization Bearer header or Cookie
 * 2. Verifies Token validity & signature
 * 3. Decodes User Information
 * 4. Attaches User Details to req.user
 * 5. Allows or denies access to protected routes
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Check Authorization header for Bearer scheme
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      // Extract token string after 'Bearer '
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      // Alternatively, check for token stored in browser cookie
      token = req.cookies.token;
    }

    // Deny access if no JWT token is present
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized access: No authentication token provided. Please sign in.',
      });
    }

    try {
      // Verify JWT Token & decode payload
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch authentic User details from database (excluding password hash)
      const currentUser = await User.findById(decoded.id);

      if (!currentUser) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized access: The user belonging to this token no longer exists.',
        });
      }

      // Attach User Details to req.user for downstream protected controller access
      req.user = currentUser;
      next();
    } catch (tokenErr) {
      // Token expired or invalid signature
      return res.status(401).json({
        success: false,
        error: 'Unauthorized access: Invalid or expired token.',
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { protect };
