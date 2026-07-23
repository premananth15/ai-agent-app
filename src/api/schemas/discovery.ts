import { z } from 'zod';

export const analyzeRepositorySchema = z.object({
  repositoryPath: z.string().trim().min(1),
});

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
});
