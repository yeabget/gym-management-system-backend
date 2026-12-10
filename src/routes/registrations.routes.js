import express from 'express';
import { createRegistration, verifyRegistrationPayment } from '../controllers/registrations.controller.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();
router.post('/', optionalAuth, createRegistration);
router.get('/verify', verifyRegistrationPayment);

export default router;
