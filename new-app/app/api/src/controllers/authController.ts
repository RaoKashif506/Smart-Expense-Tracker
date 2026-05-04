import { Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth';
import { User } from '../models/User';
import { SignupRequest, LoginRequest, AuthResponse } from '../types/index';
import { createError } from '../middleware/errorHandler';

// Validation schemas
const signupSchema = z.object({
  email: z.string().email('Invalid email format'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export async function signup(
  req: AuthRequest,
  res: Response<{ data?: AuthResponse; error?: any }>
): Promise<void> {
  const body = signupSchema.parse(req.body);

  // Check if user already exists
  const existingUser = await User.findOne({ email: body.email });
  if (existingUser) {
    throw createError(400, 'EMAIL_EXISTS', 'User with this email already exists');
  }

  // Create new user
  const user = new User({
    email: body.email,
    fullName: body.fullName,
    passwordHash: body.password,
  });

  await user.save();

  // Generate JWT token
  const token = generateToken(user._id!.toString(), user.email);

  res.status(201).json({
    data: {
      token,
      user: {
        id: user._id!.toString(),
        email: user.email,
        fullName: user.fullName,
      },
    },
  });
}

export async function login(
  req: AuthRequest,
  res: Response<{ data?: AuthResponse; error?: any }>
): Promise<void> {
  const body = loginSchema.parse(req.body);

  // Find user by email
  const user = await User.findOne({ email: body.email }).select('+passwordHash');
  if (!user) {
    throw createError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  // Compare password
  const isPasswordValid = await user.comparePassword(body.password);
  if (!isPasswordValid) {
    throw createError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  // Generate JWT token
  const token = generateToken(user._id!.toString(), user.email);

  res.json({
    data: {
      token,
      user: {
        id: user._id!.toString(),
        email: user.email,
        fullName: user.fullName,
      },
    },
  });
}

export async function me(
  req: AuthRequest,
  res: Response<{ data?: any; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const user = await User.findById(req.userId);
  if (!user) {
    throw createError(404, 'USER_NOT_FOUND', 'User not found');
  }

  res.json({
    data: {
      id: user._id!.toString(),
      email: user.email,
      fullName: user.fullName,
    },
  });
}

function generateToken(userId: string, email: string): string {
  const secret = process.env.JWT_SECRET || 'your-secret-key';
  const expiresIn = process.env.JWT_EXPIRATION || '7d';

  return jwt.sign({ userId, email }, secret, { expiresIn: expiresIn as any });
}
