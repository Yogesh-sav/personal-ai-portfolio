import { z } from 'zod';

const educationFields = {
    isPublished: z.boolean().optional(),
institution: z.string().trim().min(1, 'Institution is required'),
  degree: z.string().trim().min(1, 'Degree is required'),
  fieldOfStudy: z.string().trim().optional(),
  location: z.string().trim().optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable().optional(),
  currentlyStudying: z.boolean().optional(),
  grade: z.string().trim().optional(),
  description: z.string().trim().optional(),
  displayOrder: z.number().int().optional(),
};

export const createEducationSchema = z.object(educationFields);

export const updateEducationSchema = z
  .object(educationFields)
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field must be provided'
  );
