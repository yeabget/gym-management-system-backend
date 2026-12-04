import express from 'express';
import { getDayPasses } from '../controllers/dayPasses.controller.js';

const router = express.Router();
router.get('/', getDayPasses);

export default router;