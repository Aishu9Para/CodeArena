import { Response } from 'express';
import { prisma } from '../config/prisma';
import { success, error } from '../utils/apiResponse';
import { AuthRequest } from '../middleware/auth';
import { Role } from '@prisma/client';
import { param } from '../utils/params';

export async function getUsers(req: AuthRequest, res: Response) {
  try {
    const { search, role, page = '1', limit = '20' } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const take = Math.min(100, parseInt(limit));
    const skip = (pageNum - 1) * take;

    const where: Record<string, unknown> = {};
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, name: true, email: true, role: true,
          college: true, isBlocked: true, createdAt: true,
          _count: { select: { registrations: true, submissions: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return success(res, { users, total, page: pageNum, totalPages: Math.ceil(total / take) });
  } catch (e) {
    return error(res, 'Failed to fetch users');
  }
}

export async function blockUser(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    if (id === req.user!.userId) return error(res, 'Cannot block yourself', 400);

    const user = await prisma.user.update({
      where: { id },
      data: { isBlocked: true },
      select: { id: true, name: true, isBlocked: true },
    });
    return success(res, user, 'User blocked');
  } catch (e) {
    return error(res, 'Failed to block user');
  }
}

export async function unblockUser(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    const user = await prisma.user.update({
      where: { id },
      data: { isBlocked: false },
      select: { id: true, name: true, isBlocked: true },
    });
    return success(res, user, 'User unblocked');
  } catch (e) {
    return error(res, 'Failed to unblock user');
  }
}

export async function deleteUser(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    if (id === req.user!.userId) return error(res, 'Cannot delete yourself', 400);
    await prisma.user.delete({ where: { id } });
    return success(res, null, 'User deleted');
  } catch (e) {
    return error(res, 'Failed to delete user');
  }
}

export async function changeUserRole(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    const { role } = req.body;
    if (!Object.values(Role).includes(role)) return error(res, 'Invalid role', 400);

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, role: true },
    });

    await prisma.notification.create({
      data: {
        userId: id,
        type: 'ROLE_CHANGED',
        title: 'Role Updated',
        message: `Your account role has been changed to ${role}.`,
        link: '/dashboard',
      },
    });

    return success(res, user, 'Role updated');
  } catch (e) {
    return error(res, 'Failed to change role');
  }
}

export async function getAnalytics(req: AuthRequest, res: Response) {
  try {
    const [
      totalUsers, totalStudents, totalOrganizers, totalAdmins,
      totalContests, totalProblems, totalSubmissions, contestsByStatus,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'ORGANIZER' } }),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.contest.count(),
      prisma.problem.count(),
      prisma.submission.count(),
      prisma.contest.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);

    // Monthly user registrations (last 6 months) – use prisma aggregation to stay DB-agnostic
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const recentUsersRaw = await prisma.user.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    });

    // Group by month in JS to avoid raw SQL
    const monthMap: Record<string, number> = {};
    for (const u of recentUsersRaw) {
      const key = u.createdAt.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      monthMap[key] = (monthMap[key] || 0) + 1;
    }
    const recentUsers = Object.entries(monthMap).map(([month, count]) => ({ month, count }));

    return success(res, {
      totalUsers, totalStudents, totalOrganizers, totalAdmins,
      totalContests, totalProblems, totalSubmissions,
      recentUsers, contestsByStatus,
    });
  } catch (e) {
    console.error(e);
    return error(res, 'Failed to fetch analytics');
  }
}

export async function getReports(req: AuthRequest, res: Response) {
  try {
    const { type, status, page = '1', limit = '20' } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const take = Math.min(100, parseInt(limit));
    const skip = (pageNum - 1) * take;

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (status) where.status = status;

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          reportedBy: { select: { id: true, name: true } },
          reportedUser: { select: { id: true, name: true } },
        },
      }),
      prisma.report.count({ where }),
    ]);

    return success(res, { reports, total, page: pageNum, totalPages: Math.ceil(total / take) });
  } catch (e) {
    return error(res, 'Failed to fetch reports');
  }
}

export async function resolveReport(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    const { status, resolvedNote } = req.body;
    const report = await prisma.report.update({ where: { id }, data: { status, resolvedNote } });
    return success(res, report, 'Report resolved');
  } catch (e) {
    return error(res, 'Failed to resolve report');
  }
}

export async function createReport(req: AuthRequest, res: Response) {
  try {
    const { type, reason, contestId, problemId, reportedUserId } = req.body;
    const report = await prisma.report.create({
      data: { reportedById: req.user!.userId, type, reason, contestId, problemId, reportedUserId },
    });
    return success(res, report, 'Report submitted', 201);
  } catch (e) {
    return error(res, 'Failed to submit report');
  }
}

export async function declareResults(req: AuthRequest, res: Response) {
  try {
    const contestId = param(req.params.contestId);
    const contest = await prisma.contest.findUnique({ where: { id: contestId } });
    if (!contest) return error(res, 'Contest not found', 404);
    if (contest.organizerId !== req.user!.userId && req.user!.role !== 'ADMIN')
      return error(res, 'Forbidden', 403);

    await prisma.contest.update({ where: { id: contestId }, data: { status: 'COMPLETED' } });
    return success(res, null, 'Results declared. Contest marked as completed.');
  } catch (e) {
    return error(res, 'Failed to declare results');
  }
}
