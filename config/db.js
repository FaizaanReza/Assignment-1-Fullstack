const mongoose = require('mongoose');

/**
 * Connect to MongoDB instance asynchronously using Mongoose
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jwt_auth_db');
    console.log(`✅ MongoDB Connected: ${conn.connection.host} (${conn.connection.name})`);
  } catch (err) {
    console.error(`❌ MongoDB Connection Error: ${err.message}`);
    // Exit process with failure code if unable to establish database connection
    process.exit(1);
  }
};

module.exports = connectDB;
