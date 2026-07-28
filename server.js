require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// Establish connection to MongoDB database
connectDB();

const PORT = process.env.PORT || 5000;

// Start Express HTTP Server
const server = app.listen(PORT, () => {
  console.log(`🚀 Assessment-1 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`📡 Base API URL: http://localhost:${PORT}/api/v1`);
});

// Handle unhandled promise rejections gracefully
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
  // Shut down server and exit process
  server.close(() => process.exit(1));
});
