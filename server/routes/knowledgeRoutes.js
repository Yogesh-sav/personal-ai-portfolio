import express from 'express';
import { validateRequest } from '../middleware/validateRequest.js';

import {
  createKnowledgeSchema,
  updateKnowledgeSchema,
  knowledgeQuerySchema,
} from '../validators/knowledgeValidator.js';

import {
  getKnowledge,
  getAdminKnowledge,
  createKnowledge,
  updateKnowledge,
  deleteKnowledge,
} from '../controllers/knowledgeController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public route
router.get(
  '/',
  validateRequest(knowledgeQuerySchema, 'query'),
  getKnowledge
);

// Protected admin routes
router.get('/admin', protect, getAdminKnowledge);
router.post('/', protect, validateRequest(createKnowledgeSchema), createKnowledge);
router.put('/:id', protect, validateRequest(updateKnowledgeSchema), updateKnowledge);
router.delete('/:id', protect, deleteKnowledge);

export default router;