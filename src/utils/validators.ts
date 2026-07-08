import { z } from 'zod';

export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Enter a valid email address');

export const passwordSchema = z
  .string()
  .min(1, 'Password is required')
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(
    /[^A-Za-z0-9]/,
    'Password must contain at least one special character'
  );

export const nameSchema = z
  .string()
  .min(1, 'Name is required')
  .min(2, 'Name must be at least 2 characters');

export const phoneSchema = z
  .string()
  .min(10, 'Phone number must be at least 10 digits');

export const urlSchema = z
  .string()
  .url('Enter a valid website URL')
  .optional()
  .or(z.literal(''));

export const slugSchema = z
  .string()
  .regex(
    /^[a-z0-9-]+$/,
    'Slug can only contain lowercase letters, numbers and hyphens'
  );

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    displayName: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const resetPasswordSchema = z.object({
  email: emailSchema,
});

export const cardProfileSchema = z.object({
  name: nameSchema,
  jobTitle: z.string().min(1, 'Job title is required'),
  company: z.string().min(1, 'Company name is required'),
  bio: z
    .string()
    .max(300, 'Bio cannot exceed 300 characters')
    .optional(),
  email: emailSchema,
  phone: phoneSchema.optional(),
  website: urlSchema,
  location: z.string().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type CardProfileFormData = z.infer<typeof cardProfileSchema>;