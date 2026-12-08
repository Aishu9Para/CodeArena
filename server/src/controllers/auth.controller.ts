import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../config/prisma';
import { signToken } from '../utils/jwt';
import { success, error } from '../utils/apiResponse';
import { sendMail } from '../config/mailer';
import { AuthRequest } from '../middleware/auth';
import { env } from '../config/env';

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, college } = req.body;

    // Validate email format strictly
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!email || !emailRegex.test(email)) {
      return error(res, 'Please enter a valid email address', 400);
    }

    // Validate name
    if (!name || name.trim().length < 2) {
      return error(res, 'Name must be at least 2 characters', 400);
    }

    // Validate password
    if (!password || password.length < 8) {
      return error(res, 'Password must be at least 8 characters', 400);
    }

    const exists = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (exists) return error(res, 'This email is already registered. Please sign in.', 400);

    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashed,
        college: college?.trim() || null,
        profile: { create: {} },
      },
      select: { id: true, name: true, email: true, role: true, college: true, createdAt: true },
    });

    // Send welcome email (non-blocking — won't fail registration if email fails)
    sendMail(
      user.email,
      '🎉 Welcome to CodeArena!',
      `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0B1120; color: #F8FAFC; padding: 32px; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #6366F1; font-size: 2rem; margin: 0;">CodeArena</h1>
          <p style="color: #94A3B8; margin-top: 8px;">Competitive Programming Platform</p>
        </div>
        
        <h2 style="color: #F8FAFC;">Welcome, ${user.name}! 🚀</h2>
        
        <p style="color: #CBD5E1; line-height: 1.7;">
          Your CodeArena account has been created successfully. You're now ready to participate in coding contests, solve problems, and compete with students across India!
        </p>

        <div style="background: rgba(99,102,241,0.1); border: 1px solid rgba(99,102,241,0.3); border-radius: 12px; padding: 20px; margin: 24px 0;">
          <h3 style="color: #a5b4fc; margin: 0 0 12px;">What you can do:</h3>
          <ul style="color: #CBD5E1; line-height: 2; padding-left: 20px; margin: 0;">
            <li>🏆 Register for upcoming coding contests</li>
            <li>💡 Solve problems with AI-powered hints</li>
            <li>📊 Track your progress on the leaderboard</li>
            <li>🏅 Earn certificates for participation</li>
          </ul>
        </div>

        <div style="text-align: center; margin-top: 28px;">
          <a href="${env.FRONTEND_URL}/contests" 
             style="background: linear-gradient(135deg, #6366F1, #8B5CF6); color: white; padding: 14px 32px; border-radius: 12px; text-decoration: none; font-weight: bold; display: inline-block;">
            Browse Contests →
          </a>
        </div>

        <p style="color: #475569; font-size: 0.8rem; text-align: center; margin-top: 32px;">
          You registered with: ${user.email}<br/>
          If you didn't create this account, please ignore this email.
        </p>

        <div style="border-top: 1px solid rgba(99,102,241,0.2); margin-top: 24px; padding-top: 16px; text-align: center;">
          <p style="color: #334155; font-size: 0.75rem; margin: 0;">
            © ${new Date().getFullYear()} CodeArena • The modern contest platform for colleges
          </p>
        </div>
      </div>
      `
    ).catch(err => console.log('[Welcome email skipped]', err?.message));

    const token = signToken({ userId: user.id, role: user.role, email: user.email });
    return success(res, { user, token }, 'Registration successful', 201);
  } catch (e) {
    console.error(e);
    return error(res, 'Registration failed');
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return error(res, 'Invalid credentials', 401);
    if (user.isBlocked) return error(res, 'Account is blocked', 403);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return error(res, 'Invalid credentials', 401);

    const token = signToken({ userId: user.id, role: user.role, email: user.email });
    const { password: _p, ...safeUser } = user;
    return success(res, { user: safeUser, token }, 'Login successful');
  } catch (e) {
    console.error(e);
    return error(res, 'Login failed');
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true, name: true, email: true, role: true, college: true,
        createdAt: true, isBlocked: true,
        profile: true,
      },
    });
    if (!user) return error(res, 'User not found', 404);
    return success(res, user);
  } catch (e) {
    return error(res, 'Failed to get user');
  }
}

export async function forgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    // Always return success to prevent email enumeration
    if (!user) return success(res, null, 'If that email exists, a reset link was sent');

    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordResetToken: token, passwordResetExpires: expires },
    });

    const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${token}`;
    await sendMail(
      email,
      'CodeArena – Reset Your Password',
      `<h2>Password Reset</h2><p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 1 hour.</p>`
    );

    return success(res, null, 'If that email exists, a reset link was sent');
  } catch (e) {
    return error(res, 'Failed to process request');
  }
}

export async function resetPassword(req: Request, res: Response) {
  try {
    const { token, password } = req.body;
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpires: { gt: new Date() },
      },
    });
    if (!user) return error(res, 'Invalid or expired reset token', 400);

    const hashed = await bcrypt.hash(password, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashed, passwordResetToken: null, passwordResetExpires: null },
    });

    return success(res, null, 'Password reset successful');
  } catch (e) {
    return error(res, 'Failed to reset password');
  }
}

export async function changePassword(req: AuthRequest, res: Response) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) return error(res, 'User not found', 404);

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return error(res, 'Current password is incorrect', 400);

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id: user.id }, data: { password: hashed } });

    return success(res, null, 'Password changed successfully');
  } catch (e) {
    return error(res, 'Failed to change password');
  }
}
