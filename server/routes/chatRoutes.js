
import express from 'express';

import { validateRequest } from '../middleware/validateRequest.js';
import chatRateLimiter from '../middleware/chatRateLimiter.js';

import { chatMessageSchema } from '../validators/chatValidator.js';

import {
  getChatHistory,
  sendChatMessage,
  clearChatConversation,
} from '../controllers/chatController.js';

const router = express.Router();

// Public: restore the current visitor's conversation.
router.get(
  '/',
  chatRateLimiter,
  getChatHistory
);

// Public: send a message to the portfolio assistant.
router.post(
  '/',
  chatRateLimiter,
  validateRequest(chatMessageSchema),
  sendChatMessage
);

// Public: clear the visitor's conversation memory.
router.delete(
  '/',
  chatRateLimiter,
  clearChatConversation
);

export default router;
