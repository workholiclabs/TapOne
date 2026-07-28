import { z } from 'zod';

export const leadFormSchema = z.object({
  name: z.string().min(1, 'Name is required').min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  phone: z
    .string()
    .regex(/^\+?[\d\s\-().]{7,20}$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('')),
  company: z.string().optional(),
  jobTitle: z.string().optional(),
  notes: z.string().max(500, 'Notes cannot exceed 500 characters').optional(),
  source: z.enum(['qr', 'nfc', 'link', 'manual', 'other']).default('manual'),
});

export type LeadFormData = z.infer<typeof leadFormSchema>;

export const leadNoteSchema = z.object({
  content: z.string().min(1, 'Note cannot be empty').max(500, 'Note cannot exceed 500 characters'),
});

export type LeadNoteFormData = z.infer<typeof leadNoteSchema>;
