import { Response } from 'express';
import { prisma } from '../config/prisma';
import { success, error } from '../utils/apiResponse';
import { AuthRequest } from '../middleware/auth';
import { param } from '../utils/params';

export async function getNotifications(req: AuthRequest, res: Response) {
  try {
    const { page = '1', limit = '20' } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const take = Math.min(100, parseInt(limit));
    const skip = (pageNum - 1) * take;
    const userId = req.user!.userId;

    const [notifications, total, unread] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.notification.count({ where: { userId } }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    return success(res, { notifications, total, unread, page: pageNum, totalPages: Math.ceil(total / take) });
  } catch (e) {
    return error(res, 'Failed to fetch notifications');
  }
}

export async function markRead(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    const userId = req.user!.userId;
    await prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
    return success(res, null, 'Marked as read');
  } catch (e) {
    return error(res, 'Failed to mark notification');
  }
}

export async function markAllRead(req: AuthRequest, res: Response) {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.userId, isRead: false },
      data: { isRead: true },
    });
    return success(res, null, 'All notifications marked as read');
  } catch (e) {
    return error(res, 'Failed to mark notifications');
  }
}

export async function deleteNotification(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    const userId = req.user!.userId;
    await prisma.notification.deleteMany({ where: { id, userId } });
    return success(res, null, 'Notification deleted');
  } catch (e) {
    return error(res, 'Failed to delete notification');
  }
}
