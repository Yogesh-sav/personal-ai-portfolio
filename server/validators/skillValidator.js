import { z } from 'zod';

const skillFields = {
    isPublished: z.boolean().optional(),
name: z.string().trim().min(1, 'Skill name is required'),

  category: z.enum([
    'programming',
    'frontend',
    'backend',
    'database',
    'machine-learning',
    'devops',
    'tools',
    'other',
  ]),

  proficiency: z
    .enum(['beginner', 'intermediate', 'advanced'])
    .optional(),

  icon: z.string().optional(),

  displayOrder: z.number().int().optional(),
};

export const createSkillSchema = z.object(skillFields);

export const updateSkillSchema = z
  .object(skillFields)
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field must be provided'
  );