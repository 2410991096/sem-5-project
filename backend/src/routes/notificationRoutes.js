import { Router } from 'express';
import {
  getNotifications,
  markAllAsRead,
  markAsRead,
  handleFollowRequest,
} from '../controllers/notificationController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', getNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);
router.patch('/:id/request', handleFollowRequest);

export default router;
