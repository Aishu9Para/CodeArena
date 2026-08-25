import { Router } from 'express';
import {
  getUsers, blockUser, unblockUser, deleteUser, changeUserRole,
  getAnalytics, getReports, resolveReport, createReport, declareResults,
} from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Analytics (admin only)
router.get('/analytics', authenticate, authorize('ADMIN'), getAnalytics);

// User management (admin only)
router.get('/users', authenticate, authorize('ADMIN'), getUsers);
router.patch('/users/:id/block', authenticate, authorize('ADMIN'), blockUser);
router.patch('/users/:id/unblock', authenticate, authorize('ADMIN'), unblockUser);
router.delete('/users/:id', authenticate, authorize('ADMIN'), deleteUser);
router.patch('/users/:id/role', authenticate, authorize('ADMIN'), changeUserRole);

// Reports
router.get('/reports', authenticate, authorize('ADMIN'), getReports);
router.patch('/reports/:id/resolve', authenticate, authorize('ADMIN'), resolveReport);
router.post('/reports', authenticate, createReport);

// Results
router.patch('/contests/:contestId/results', authenticate, authorize('ORGANIZER', 'ADMIN'), declareResults);

export default router;
