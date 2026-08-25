import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { success, error } from '../utils/apiResponse';
import { param } from '../utils/params';

export async function getLeaderboard(req: Request, res: Response) {
  try {
    const contestId = param(req.params.contestId);

    const contest = await prisma.contest.findUnique({ where: { id: contestId } });
    if (!contest) return error(res, 'Contest not found', 404);

    const submissions = await prisma.submission.findMany({
      where: { contestId, status: 'ACCEPTED' },
      include: {
        user: {
          select: {
            id: true, name: true, college: true,
            profile: { select: { avatarUrl: true } },
          },
        },
      },
      orderBy: { submittedAt: 'asc' },
    });

    const userMap = new Map<string, {
      userId: string; name: string; college: string | null; avatarUrl: string | null;
      solved: number; score: number; penalty: number; lastAccepted: Date | null;
    }>();

    for (const sub of submissions) {
      const existing = userMap.get(sub.userId);
      if (existing) {
        existing.solved += 1;
        existing.score += sub.score;
        existing.penalty += sub.penalty;
        existing.lastAccepted = sub.submittedAt;
      } else {
        userMap.set(sub.userId, {
          userId: sub.userId,
          name: sub.user.name,
          college: sub.user.college,
          avatarUrl: sub.user.profile?.avatarUrl ?? null,
          solved: 1,
          score: sub.score,
          penalty: sub.penalty,
          lastAccepted: sub.submittedAt,
        });
      }
    }

    // Add wrong-answer penalties
    const wrongSubs = await prisma.submission.findMany({
      where: { contestId, status: { not: 'ACCEPTED' } },
      select: { userId: true, penalty: true },
    });
    for (const sub of wrongSubs) {
      const u = userMap.get(sub.userId);
      if (u) u.penalty += sub.penalty;
    }

    const leaderboard = Array.from(userMap.values())
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (a.penalty !== b.penalty) return a.penalty - b.penalty;
        return (a.lastAccepted?.getTime() || 0) - (b.lastAccepted?.getTime() || 0);
      })
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

    return success(res, { leaderboard, contest: { id: contest.id, title: contest.title, status: contest.status } });
  } catch (e) {
    console.error(e);
    return error(res, 'Failed to fetch leaderboard');
  }
}
