import { Response } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { AuthRequest } from '../middleware/auth';
import { User } from '../models/User';
import { createError } from '../middleware/errorHandler';

const updateProfileSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email format').optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

export async function getProfile(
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
      id: user._id?.toString(),
      email: user.email,
      fullName: user.fullName,
      createdAt: user.createdAt,
    },
  });
}

export async function updateProfile(
  req: AuthRequest,
  res: Response<{ data?: any; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const body = updateProfileSchema.parse(req.body);

  const user = await User.findById(req.userId);

  if (!user) {
    throw createError(404, 'USER_NOT_FOUND', 'User not found');
  }

  // Check if email is already taken
  if (body.email && body.email !== user.email) {
    const existingUser = await User.findOne({ email: body.email });
    if (existingUser) {
      throw createError(400, 'EMAIL_EXISTS', 'Email is already taken');
    }
  }

  if (body.fullName) {
    user.fullName = body.fullName;
  }

  if (body.email) {
    user.email = body.email;
  }

  await user.save();

  res.json({
    data: {
      id: user._id?.toString(),
      email: user.email,
      fullName: user.fullName,
      createdAt: user.createdAt,
    },
  });
}

export async function changePassword(
  req: AuthRequest,
  res: Response<{ data?: any; error?: any }>
): Promise<void> {
  if (!req.userId) {
    throw createError(401, 'UNAUTHORIZED', 'User not authenticated');
  }

  const body = changePasswordSchema.parse(req.body);

  const user = await User.findById(req.userId).select('+passwordHash');

  if (!user) {
    throw createError(404, 'USER_NOT_FOUND', 'User not found');
  }

  // Verify current password
  const isPasswordValid = await user.comparePassword(body.currentPassword);

  if (!isPasswordValid) {
    throw createError(401, 'INVALID_PASSWORD', 'Current password is incorrect');
  }

  // Update password
  user.passwordHash = body.newPassword;
  await user.save();

  res.json({
    data: {
      message: 'Password changed successfully',
    },
  });
}
