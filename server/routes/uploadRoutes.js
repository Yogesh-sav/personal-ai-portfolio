
import express from 'express';

import { protect } from '../middleware/authMiddleware.js';

import {
  uploadImage,
  uploadResume as uploadResumeFile,
  verifyImageSignature,
  verifyResumeSignature,
} from '../middleware/uploadMiddleware.js';

import {
  uploadProfileImage,
  uploadResume,
} from '../controllers/uploadController.js';

const router = express.Router();

// Profile image upload
router.post(
  '/image',
  protect,
  uploadImage,
  verifyImageSignature,
  uploadProfileImage
);

// Resume PDF upload
router.post(
  '/resume',
  protect,
  uploadResumeFile,
  verifyResumeSignature,
  uploadResume
);

export default router;
