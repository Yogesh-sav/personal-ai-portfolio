import express from 'express';

import {
  getExperiences,
  getAdminExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
} from '../controllers/experienceController.js';

import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

import {
  createExperienceSchema,
  updateExperienceSchema,
} from '../validators/experienceValidator.js';

const router = express.Router();

// Protected admin routes
router.get('/admin', protect, getAdminExperiences);
router.post('/', protect, validateRequest(createExperienceSchema), createExperience);
router.put('/:id', protect, validateRequest(updateExperienceSchema), updateExperience);
router.delete('/:id', protect, deleteExperience);

// Public route
router.get('/', getExperiences);

export default router;