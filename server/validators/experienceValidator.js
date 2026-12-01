import { z } from 'zod';

const experienceFields = {
    isPublished: z.boolean().optional(),
company: z.string().trim().min(1, 'Company is required'),
  position: z.string().trim().min(1, 'Position is required'),
  employmentType: z
    .enum(['internship', 'full-time', 'part-time', 'freelance', 'other'])
    .optional(),
  location: z.string().optional(),
  description: z.string().trim().min(1, 'Description is required'),
  technologies: z.array(z.string().trim().min(1)).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable().optional(),
  currentlyWorking: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
};

export const createExperienceSchema = z.object(experienceFields);

export const updateExperienceSchema = z
  .object(experienceFields)
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field must be provided'
  );