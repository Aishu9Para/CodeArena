import { Router } from 'express';
import { getLeaderboard } from '../controllers/leaderboard.controller';

const router = Router();

router.get('/:contestId', getLeaderboard);

export default router;
