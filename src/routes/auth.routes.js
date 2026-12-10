import express from 'express';
import {
  adminLogin,
  getCurrentUser,
  logout,
  memberLogin,
  registerMember
} from '../controllers/auth.controller.js';
import { limitLoginAttempts } from '../middleware/loginRateLimit.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/admin/login', limitLoginAttempts, adminLogin);
router.post('/member/register', limitLoginAttempts, registerMember);
router.post('/member/login', limitLoginAttempts, memberLogin);
router.post('/logout', logout);
router.get('/me', requireAuth(), getCurrentUser);

export default router;
