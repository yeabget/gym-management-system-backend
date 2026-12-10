import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';

import plansRoutes from './src/routes/plans.routes.js';
import dayPassesRoutes from './src/routes/dayPasses.routes.js';
import scheduleRoutes from './src/routes/schedule.routes.js';
import galleryRoutes from './src/routes/gallery.routes.js';
import registrationsRoutes from './src/routes/registrations.routes.js';
import inquiriesRoutes from './src/routes/inquiries.routes.js';
import authRoutes from './src/routes/auth.routes.js';
import adminRoutes from './src/routes/admin.routes.js';
import memberRoutes from './src/routes/member.routes.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/member', memberRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/day-passes', dayPassesRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/registrations', registrationsRoutes);
app.use('/api/inquiries', inquiriesRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'SweatBox Landing API running' });
});

const PORT = process.env.PORT || 5000;

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((error, req, res, next) => {
  console.error('Unhandled API error:', error);
  const status = error.status === 400 ? 400 : 500;
  res.status(status).json({
    message: status === 400 ? 'Invalid request body.' : 'Internal server error.'
  });
});

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error('Failed to start API server:', error);
  process.exitCode = 1;
});