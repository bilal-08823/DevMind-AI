import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const askQuestionSchema = z.object({
  params: z.object({
    repoId: z.string().regex(objectIdRegex, 'Invalid repository ID format'),
  }),
  body: z.object({
    question: z
      .string({ required_error: 'Question is required' })
      .trim()
      .min(2, 'Question must be at least 2 characters')
      .max(2000, 'Question cannot exceed 2000 characters'),
    sessionId: z
      .string()
      .regex(objectIdRegex, 'Invalid session ID format')
      .optional()
      .nullable(),
  }),
});

export const sessionIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid session ID format'),
  }),
});
