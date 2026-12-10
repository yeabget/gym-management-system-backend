import express from 'express';
import {
  createAdminDayPass,
  createAdminPlan,
  deleteAdminDayPass,
  deleteAdminPlan,
  getAdminDayPasses,
  getAdminInquiries,
  getAdminMembers,
  getAdminOverview,
  getAdminPlans,
  getAdminRegistrations,
  getAdminSchedules,
  updateAdminDayPass,
  updateAdminInquiry,
  updateAdminPlan,
  updateAdminRegistration,
  updateAdminSchedule
} from '../controllers/admin.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth('admin'));

router.get('/overview', getAdminOverview);
router.get('/registrations', getAdminRegistrations);
router.patch('/registrations/:id', updateAdminRegistration);
router.get('/members', getAdminMembers);
router.get('/inquiries', getAdminInquiries);
router.patch('/inquiries/:id', updateAdminInquiry);
router.get('/plans', getAdminPlans);
router.post('/plans', createAdminPlan);
router.put('/plans/:id', updateAdminPlan);
router.delete('/plans/:id', deleteAdminPlan);
router.get('/day-passes', getAdminDayPasses);
router.post('/day-passes', createAdminDayPass);
router.put('/day-passes/:id', updateAdminDayPass);
router.delete('/day-passes/:id', deleteAdminDayPass);
router.get('/schedules', getAdminSchedules);
router.put('/schedules/:branch', updateAdminSchedule);

export default router;
