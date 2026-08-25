import { Response } from 'express';
import { prisma } from '../config/prisma';
import { success, error } from '../utils/apiResponse';
import { AuthRequest } from '../middleware/auth';
import { param } from '../utils/params';

export async function getMyCertificates(req: AuthRequest, res: Response) {
  try {
    const certs = await prisma.certificate.findMany({
      where: { userId: req.user!.userId },
      include: { contest: { select: { id: true, title: true, endTime: true } } },
      orderBy: { issuedAt: 'desc' },
    });
    return success(res, certs);
  } catch (e) {
    return error(res, 'Failed to fetch certificates');
  }
}

export async function generateCertificates(req: AuthRequest, res: Response) {
  try {
    const contestId = param(req.params.contestId);
    const contest = await prisma.contest.findUnique({ where: { id: contestId } });
    if (!contest) return error(res, 'Contest not found', 404);
    if (contest.organizerId !== req.user!.userId && req.user!.role !== 'ADMIN')
      return error(res, 'Forbidden', 403);
    if (contest.status !== 'COMPLETED')
      return error(res, 'Contest must be completed first', 400);

    const subs = await prisma.submission.groupBy({
      by: ['userId'],
      where: { contestId },
      _sum: { score: true },
      orderBy: { _sum: { score: 'desc' } },
    });

    const certs = await Promise.all(
      subs.map(async (entry, idx) => {
        const scoreVal = entry._sum?.score ?? 0;
        return prisma.certificate.upsert({
          where: { userId_contestId: { userId: entry.userId, contestId } },
          create: { userId: entry.userId, contestId, rank: idx + 1, score: scoreVal },
          update: { rank: idx + 1, score: scoreVal },
        });
      })
    );

    await prisma.notification.createMany({
      data: certs.map(c => ({
        userId: c.userId,
        type: 'CERTIFICATE_READY' as const,
        title: 'Certificate Ready!',
        message: `Your certificate for "${contest.title}" is ready to download.`,
        link: `/certificates`,
      })),
      skipDuplicates: true,
    });

    return success(res, certs, `Generated ${certs.length} certificates`);
  } catch (e) {
    console.error(e);
    return error(res, 'Failed to generate certificates');
  }
}

export async function getCertificate(req: AuthRequest, res: Response) {
  try {
    const id = param(req.params.id);
    const cert = await prisma.certificate.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true, college: true } },
        contest: { select: { title: true, endTime: true, organizer: { select: { name: true } } } },
      },
    });
    if (!cert) return error(res, 'Certificate not found', 404);
    return success(res, cert);
  } catch (e) {
    return error(res, 'Failed to fetch certificate');
  }
}
