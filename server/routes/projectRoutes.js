import express from 'express';
import { validateRequest } from '../middleware/validateRequest.js';


import {
  createProjectSchema,
  updateProjectSchema,
} from '../validators/projectValidator.js';


import {
  getProjects,
  getAdminProjects,
  getProjectBySlug,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getProjects);
router.get('/admin', protect, getAdminProjects);
router.get('/:slug', getProjectBySlug);

// Protected admin routes
router.post('/', protect, validateRequest(createProjectSchema), createProject);
router.put( '/:id', protect, validateRequest(updateProjectSchema), updateProject);
router.delete('/:id', protect, deleteProject);

export default router;