import express from 'express';
import { createInquiry } from '../controllers/inquiries.controller.js';

const router = express.Router();
router.post('/', createInquiry);

export default router;