const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

// Route definitions
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

// Initialize Express app
const app = express();

// Body parser middleware - allows reading JSON payloads in req.body
app.use(express.json());

// Cookie parser middleware - allows reading/setting JWT tokens in cookies
app.use(cookieParser());

// CORS middleware - enable Cross-Origin Resource Sharing for API client requests
app.use(cors());

// URL Sanitization middleware - automatically strip trailing newlines (%0A, %0D) caused by copy-pasting URLs into Postman / Thunder Client
app.use((req, res, next) => {
  if (req.url) {
    req.url = req.url.replace(/%0A|%0D|[\r\n]/gi, '');
  }
  next();
});

// Root API documentation & Healthcheck endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Assessment-1: JWT Authentication & User Authorization System API',
    endpoints: {
      auth: {
        signup: 'POST /api/v1/auth/signup',
        signin: 'POST /api/v1/auth/signin',
        logout: 'POST /api/v1/auth/logout (Protected)',
      },
      user: {
        viewProfile: 'GET /api/v1/users/profile (Protected)',
        updateProfile: 'PUT /api/v1/users/profile (Protected)',
        updateEmail: 'PUT /api/v1/users/email (Protected)',
        updatePassword: 'PUT /api/v1/users/password (Protected)',
      },
    },
  });
});

// Mount API routers under modular versioned paths
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);

// Catch-all 404 Handler for non-existent route paths
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: `API Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global structured JSON Error Handler Middleware
app.use(errorHandler);

module.exports = app;
