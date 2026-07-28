const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * Mongoose Schema representing the User Collection
 * Fields: id (provided via Mongoose defaults & virtuals), name, email, password
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false, // Ensure encrypted hash is excluded from normal queries by default
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/**
 * Pre-save Middleware: Encrypt password using bcryptjs before storing in MongoDB
 */
userSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified (or is newly created)
  if (!this.isModified('password')) {
    return next();
  }

  // Generate cryptographic salt and hash the password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Instance Method: Compare raw input password with encrypted hash stored in database
 * @param {string} enteredPassword - Raw plain text password to verify
 * @returns {Promise<boolean>} Result of bcrypt password comparison
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * Instance Method: Generate JSON Web Token signed with user's ID
 * @returns {string} Signed JWT token string
 */
userSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

const User = mongoose.model('User', userSchema);

module.exports = User;
