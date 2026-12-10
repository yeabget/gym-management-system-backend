import express from 'express';
import {
  getMemberProfile,
  getMemberRegistrations,
  updateMemberProfile
} from '../controllers/member.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth('member'));
router.get('/me', getMemberProfile);
router.patch('/me', updateMemberProfile);
router.get('/registrations', getMemberRegistrations);

export default router;
