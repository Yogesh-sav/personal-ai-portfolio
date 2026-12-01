import { z } from 'zod';

const projectFields = {
  title: z.string().trim().min(1, 'Title is required'),
  slug: z
    .string()
    .trim()
    .min(1, 'Slug is required')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers, and hyphens'),
  shortDescription: z.string().trim().min(1, 'Short description is required'),
  description: z.string().trim().min(1, 'Description is required'),
  technologies: z.array(z.string().trim().min(1)).optional(),
  category: z.string().trim().optional(),
  image: z.string().optional(),
  githubUrl: z.string().url().or(z.literal('')).optional(),
  liveUrl: z.string().url().or(z.literal('')).optional(),
  featured: z.boolean().optional(),
  status: z.enum(['completed', 'in-progress', 'planned']).optional(),
  displayOrder: z.number().int().optional(),
};

export const createProjectSchema = z.object(projectFields);

export const updateProjectSchema = z
  .object(projectFields)
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field must be provided'
  );