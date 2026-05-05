import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1).max(120),
  role: z.enum(['CLINICIAN', 'PATIENT']).default('CLINICIAN'),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const chatSchema = z.object({
  message: z.string().min(1),
  patientId: z.string().optional(),
});
export type ChatInput = z.infer<typeof chatSchema>;

export const interpretLabsSchema = z.object({
  patientId: z.string().min(1),
});
export type InterpretLabsInput = z.infer<typeof interpretLabsSchema>;

// Quick-add: patient logs a manual reading.
// At least one field is required.
export const logReadingSchema = z
  .object({
    systolic: z.coerce.number().int().min(60).max(250).optional(),
    diastolic: z.coerce.number().int().min(30).max(180).optional(),
    hr: z.coerce.number().int().min(20).max(220).optional(),
    glucose: z.coerce.number().int().min(30).max(700).optional(),
    steps: z.coerce.number().int().min(0).max(100000).optional(),
    sleepHrs: z.coerce.number().min(0).max(24).optional(),
    date: z.string().optional(), // ISO date; defaults to today
  })
  .refine(
    (v) =>
      v.systolic !== undefined ||
      v.diastolic !== undefined ||
      v.hr !== undefined ||
      v.glucose !== undefined ||
      v.steps !== undefined ||
      v.sleepHrs !== undefined,
    { message: 'Provide at least one reading field' }
  );
export type LogReadingInput = z.infer<typeof logReadingSchema>;
