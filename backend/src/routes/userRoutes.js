import { Router } from 'express';
import {
  getUserByUsername,
  toggleFollowUser,
  getSuggestedUsers,
  searchUsers,
} from '../controllers/userController.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';


const router = Router();


router.get('/suggested', optionalAuth, getSuggestedUsers);
router.get('/search', optionalAuth, searchUsers);
router.get('/:username', optionalAuth, getUserByUsername);
router.post('/:username/follow', requireAuth, toggleFollowUser);

export default router;

