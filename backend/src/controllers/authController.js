import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const generateToken = (userId) => {
  return jwt.sign({ sub: userId.toString() }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

/**
 * Register a new user
 * POST /api/auth/register
 */




export const register = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body || {};

  if (!name || !username || !email || !password || !name.trim() || !username.trim() || !email.trim()) {
    throw new ApiError(400, 'All fields are required');
  }

  if (typeof password !== 'string' || password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }

  const cleanUsername = username.toLowerCase().trim();
  const cleanEmail = email.toLowerCase().trim();

  const existingUsername = await User.findOne({ username: cleanUsername });
  if (existingUsername) {
    throw new ApiError(409, 'Username already taken');
  }

  const existingEmail = await User.findOne({ email: cleanEmail });
  if (existingEmail) {
    throw new ApiError(409, 'Email already registered');
  }




  const salt = await bcrypt.genSalt(10);
  //const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const user = await User.create({
    name: name.trim(),
    username: cleanUsername,
    email: cleanEmail,
    passwordHash,
  });

  const token = generateToken(user._id);

  res.status(201).json({
    token,
    user,
  });
});

/**
 * Log in an existing user
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body || {};

  if (!identifier || !password) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const cleanIdentifier = String(identifier).toLowerCase().trim();

  const user = await User.findOne({
    $or: [{ email: cleanIdentifier }, { username: cleanIdentifier }],
  }).select('+passwordHash');

  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const token = generateToken(user._id);

  res.status(200).json({
    token,
    user,
  });
});

/**
 * Get current authenticated user
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    user: req.user,
  });
});
