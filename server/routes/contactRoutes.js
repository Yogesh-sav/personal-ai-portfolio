import express from 'express';
import { validateRequest } from '../middleware/validateRequest.js';
import { protect } from '../middleware/authMiddleware.js';
import contactRateLimiter from '../middleware/contactRateLimiter.js';

import {
  createContactMessageSchema,
  updateContactMessageSchema,
  contactMessageParamsSchema,
  contactMessageQuerySchema,
} from '../validators/contactValidator.js';

import {
  createContactMessage,
  getContactMessages,
  updateContactMessage,
  deleteContactMessage,
} from '../controllers/contactController.js';

const router = express.Router();

// Public: submit a message
router.post(
  '/',
  contactRateLimiter,
  validateRequest(createContactMessageSchema),
  createContactMessage
);

// Admin-only: view messages
router.get(
  '/',
  protect,
  validateRequest(contactMessageQuerySchema, 'query'),
  getContactMessages
);

// Admin-only: update message status
router.patch(
  '/:id',
  protect,
  validateRequest(contactMessageParamsSchema, 'params'),
  validateRequest(updateContactMessageSchema),
  updateContactMessage
);

// Admin-only: delete message
router.delete(
  '/:id',
  protect,
  validateRequest(contactMessageParamsSchema, 'params'),
  deleteContactMessage
);

export default router;
