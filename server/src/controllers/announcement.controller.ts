import { Response } from 'express';
import { prisma } from '../config/prisma';
import { success, error } from '../utils/apiResponse';
import { AuthRequest } from '../middleware/auth';
import { param } from '../utils/params';

export async function getAnnouncements(req: AuthRequest, res: Response) {
  try {
    const contestId = param(req.params.contestId);
    const announcements = await prisma.announcement.findMany({
      where: { contestId },
      include: { author: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return success(res, announcements);
  } catch (e) {
    return error(res, 'Failed to fetch announcements');
  }
}

export async function createAnnouncement(req: AuthRequest, res: Response) {
  try {
    const contestId = param(req.params.contestId);
    const { title, content } = req.body;

    const contest = await prisma.contest.findUnique({ where: { id: contestId } });
    if (!contest) return error(res, 'Contest not found', 404);
    if (contest.organizerId !== req.user!.userId && req.user!.role !== 'ADMIN')
      return error(res, 'Forbidden', 403);

    const announcement = await prisma.announcement.create({
      data: { contestId, authorId: req.user!.userId, title, content },
    });

    const registrations = await prisma.registration.findMany({ where: { contestId } });
    await prisma.notification.createMany({
      data: registrations.map(r => ({
        userId: r.userId,
        type: 'ANNOUNCEMENT' as const,
        title: `Announcement: ${title}`,
        message: content.substring(0, 200),
        link: `/contests/${contestId}/workspace`,
      })),
    });

    return success(res, announcement, 'Announcement created', 201);
  } catch (e) {
    return error(res, 'Failed to create announcement');
  }
}

export async function updateAnnouncement(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    const { title, content } = req.body;
    const ann = await prisma.announcement.findUnique({
      where: { id },
      include: { contest: { select: { organizerId: true } } },
    });
    if (!ann) return error(res, 'Not found', 404);
    if (ann.contest.organizerId !== req.user!.userId && req.user!.role !== 'ADMIN')
      return error(res, 'Forbidden', 403);

    const updated = await prisma.announcement.update({ where: { id }, data: { title, content } });
    return success(res, updated, 'Announcement updated');
  } catch (e) {
    return error(res, 'Failed to update announcement');
  }
}

export async function deleteAnnouncement(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    const ann = await prisma.announcement.findUnique({
      where: { id },
      include: { contest: { select: { organizerId: true } } },
    });
    if (!ann) return error(res, 'Not found', 404);
    if (ann.contest.organizerId !== req.user!.userId && req.user!.role !== 'ADMIN')
      return error(res, 'Forbidden', 403);

    await prisma.announcement.delete({ where: { id } });
    return success(res, null, 'Announcement deleted');
  } catch (e) {
    return error(res, 'Failed to delete announcement');
  }
}
