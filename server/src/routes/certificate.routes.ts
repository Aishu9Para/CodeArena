import { Router } from 'express';
import { getMyCertificates, generateCertificates, getCertificate } from '../controllers/certificate.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/my', authenticate, getMyCertificates);
router.get('/:id', authenticate, getCertificate);
router.post('/contest/:contestId/generate', authenticate, authorize('ORGANIZER', 'ADMIN'), generateCertificates);

export default router;
