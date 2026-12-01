import rateLimit from 'express-rate-limit';

const chatRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Chat limit reached. Please try again in 15 minutes.',
  },
});

export default chatRateLimiter;