import express from 'express';

import {
  getEducation,
  getAdminEducation,
  createEducation,
  updateEducation,
  deleteEducation,
} from '../controllers/educationController.js';

import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

import {
  createEducationSchema,
  updateEducationSchema,
} from '../validators/educationValidator.js';

const router = express.Router();

// Protected admin routes
router.get('/admin', protect, getAdminEducation);
router.post('/', protect, validateRequest(createEducationSchema), createEducation);
router.put('/:id', protect, validateRequest(updateEducationSchema), updateEducation);
router.delete('/:id', protect, deleteEducation);

// Public route
router.get('/', getEducation);

export default router;