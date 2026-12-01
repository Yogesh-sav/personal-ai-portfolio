
import { z } from 'zod';

const categories = [
  'project',
  'skill',
  'experience',
  'education',
  'profile',
  'other',
];

export const createKnowledgeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(120, 'Title cannot exceed 120 characters'),

  content: z
    .string()
    .trim()
    .min(1, 'Content is required')
    .max(10000, 'Content cannot exceed 10000 characters'),

  category: z.enum(categories),

  relatedProject: z
    .string()
    .regex(
      /^[0-9a-fA-F]{24}$/,
      'Related project must be a valid MongoDB ID'
    )
    .optional()
    .nullable(),

  keywords: z
    .array(
      z
        .string()
        .trim()
        .min(1, 'Keywords cannot be empty')
        .max(50, 'Each keyword cannot exceed 50 characters')
    )
    .max(20, 'A maximum of 20 keywords is allowed')
    .optional(),

  isPublished: z.boolean().optional(),
});

export const updateKnowledgeSchema = createKnowledgeSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field must be provided'
  );

export const knowledgeQuerySchema = z.object({
  category: z.enum(categories).optional(),
});
