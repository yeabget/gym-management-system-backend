import express from 'express';
import { getGalleryItems } from '../controllers/gallery.controller.js';

const router = express.Router();
router.get('/', getGalleryItems);

export default router;