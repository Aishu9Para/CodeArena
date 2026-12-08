import { Router } from 'express';
import { getHint } from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// POST /api/ai/hint — authenticated students only
router.post('/hint', authenticate, getHint);

export default router;
