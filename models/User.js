import dotenv from 'dotenv';
dotenv.config(); // Load environment variables from .env file
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';



const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  bio: {
        type: String,
        maxlength: 500,
        default: ''
    },
    avatarUrl: {
        type: String,
        default: '/avatar.jpg' // Default avatar image path
    },
    coverUrl: {
        type: String,
        default: '/cover.jpg' // Default cover image path
    },
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    following: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    // Removed: watchlist field from User schema, as a separate Watchlist model is now used.
}, {
    timestamps: true // Adds createdAt and updatedAt fields
});

// Compare passwords
UserSchema.methods.comparePassword = async function (candidatePassword) {
  const bcrypt = await import('bcryptjs');
  return bcrypt.compare(candidatePassword, this.password);
};

// Generate a JWT token
UserSchema.methods.generateAuthToken = function () {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { userId: this._id },
    process.env.JWT_SECRET || 'defaultsecretkey',
    { expiresIn: '1h' }
  );
};

// Register a new user
UserSchema.statics.register = async function (username, email, password) {
  const existingUser = await this.findOne({ email });
  if (existingUser) {
    throw new Error('User already exists');
  }
  const newUser = new this({ username, email, password });
  await newUser.save();
  const token = newUser.generateAuthToken();
  return {
    user: {
      id: newUser._id,
      username: newUser.username,
      email: newUser.email,
    },
    token,
  };
};

// Login user
UserSchema.statics.login = async function (email, password) {
  const user = await this.findOne({ email });
  if (!user) throw new Error('User not found');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error('Invalid password');

  return user;
};

// Update user info
UserSchema.statics.updateUser = async function (userId, updateData) {
  const user = await this.findByIdAndUpdate(userId, updateData, { new: true });
  if (!user) throw new Error('User not found');
  return user;
};



// Delete user
UserSchema.statics.deleteUser = async function (userId) {
  const user = await this.findByIdAndDelete(userId);
  if (!user) throw new Error('User not found');
  return user;
};

const User = mongoose.models.User || mongoose.model('User', UserSchema);
export default User;
