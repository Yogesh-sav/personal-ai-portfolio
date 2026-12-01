import { z } from 'zod';

export const createContactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name must contain at least 2 characters').max(100),
  email: z.string().trim().email('Enter a valid email address').max(254),
  subject: z.string().trim().min(3, 'Subject must contain at least 3 characters').max(150),
  message: z.string().trim().min(10, 'Message must contain at least 10 characters').max(5000),
}).strict();

export const updateContactMessageSchema = z.object({
  status: z.enum(['read', 'unread']),
}).strict();

export const contactMessageParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid message ID'),
});

export const contactMessageQuerySchema = z.object({
  status: z.enum(['all', 'read', 'unread']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
