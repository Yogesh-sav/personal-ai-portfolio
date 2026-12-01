import express from 'express';

import {
  getSkills,
  getAdminSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from '../controllers/skillController.js';

import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';

import {
  createSkillSchema,
  updateSkillSchema,
} from '../validators/skillValidator.js';

const router = express.Router();

// Protected admin routes
router.get('/admin', protect, getAdminSkills);
router.post('/', protect, validateRequest(createSkillSchema), createSkill);
router.put('/:id', protect, validateRequest(updateSkillSchema), updateSkill);
router.delete('/:id', protect, deleteSkill);

// Public route
router.get('/', getSkills);

export default router;