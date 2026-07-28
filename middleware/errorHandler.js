/**
 * Global Express Error Handling Middleware
 * Captures operational and validation errors, formatting them into structured JSON responses.
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error console stack for dev diagnostics
  if (process.env.NODE_ENV === 'development') {
    console.error(err);
  }

  // Mongoose Bad ObjectId / Cast Error
  if (err.name === 'CastError') {
    const message = `Resource not found with ID of ${err.value}`;
    error = new Error(message);
    error.statusCode = 404;
  }

  // Mongoose Duplicate Key Error (e.g. email already exists during sign up)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `An account with that ${field} already exists. Please sign in or try another one.`;
    error = new Error(message);
    error.statusCode = 400;
  }

  // Mongoose Validation Error (e.g. missing required fields, email invalid)
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
    error = new Error(message);
    error.statusCode = 400;
  }

  // JSON Web Token Authentication Errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid authentication token. Authorization denied.';
    error = new Error(message);
    error.statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Authentication token has expired. Please sign in again.';
    error = new Error(message);
    error.statusCode = 401;
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;
