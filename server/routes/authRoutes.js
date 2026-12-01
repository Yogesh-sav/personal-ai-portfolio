import express from 'express';
import {
  loginAdmin,
  getCurrentAdmin,
  logoutAdmin,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { loginSchema } from '../validators/authValidator.js';
import authRateLimiter from '../middleware/authRateLimiter.js';

const router = express.Router();

router.post(
  '/login',
  authRateLimiter,
  validateRequest(loginSchema),
  loginAdmin
);

router.get('/me', protect, getCurrentAdmin);
router.post('/logout', protect, logoutAdmin);

export default router;