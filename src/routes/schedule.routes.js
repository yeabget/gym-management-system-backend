import express from 'express';
import { getScheduleByBranch } from '../controllers/schedule.controller.js';

const router = express.Router();
router.get('/:branch', getScheduleByBranch);

export default router;