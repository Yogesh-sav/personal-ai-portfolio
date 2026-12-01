
import express from 'express';

import {
  getProfile,
  createProfile,
  updateProfile,
} from '../controllers/profileController.js';

import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

import {
  createProfileSchema,
  updateProfileSchema,
} from '../validators/profileValidator.js';

const router = express.Router();

// Public route
router.get('/', getProfile);

// Protected admin routes
router.post(
  '/',
  protect,
  validateRequest(createProfileSchema),
  createProfile
);

router.put(
  '/',
  protect,
  validateRequest(updateProfileSchema),
  updateProfile
);

export default router;
