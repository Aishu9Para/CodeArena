import { Router } from 'express';
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../controllers/announcement.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/contest/:contestId', getAnnouncements);
router.post('/contest/:contestId', authenticate, authorize('ORGANIZER', 'ADMIN'), createAnnouncement);
router.put('/:id', authenticate, authorize('ORGANIZER', 'ADMIN'), updateAnnouncement);
router.delete('/:id', authenticate, authorize('ORGANIZER', 'ADMIN'), deleteAnnouncement);

export default router;
