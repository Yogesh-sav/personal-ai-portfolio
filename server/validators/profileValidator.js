
import { z } from 'zod';

const profileFields = {
  name: z.string().trim().min(1, 'Profile name is required'),
  title: z.string().trim().optional(),
  introduction: z.string().trim().optional(),
  about: z.string().trim().optional(),

  email: z.string().trim().email('Invalid email address')
    .or(z.literal(''))
    .optional(),

  location: z.string().trim().optional(),

  githubUrl: z.string().trim().url('Invalid GitHub URL')
    .or(z.literal(''))
    .optional(),

  linkedinUrl: z.string().trim().url('Invalid LinkedIn URL')
    .or(z.literal(''))
    .optional(),

  profileImage: z.string().trim().optional(),

  resumeUrl: z.string().trim().url('Invalid resume URL')
    .or(z.literal(''))
    .optional(),
};

export const createProfileSchema = z.object(profileFields);

export const updateProfileSchema = z
  .object(profileFields)
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field must be provided'
  );
