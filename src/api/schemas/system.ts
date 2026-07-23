import { z } from 'zod';

export const repositoryDescriptorSchema = z.object({
  name: z.string().trim().min(1),
  path: z.string().trim().min(1),
  aliases: z.array(z.string().trim().min(1)).optional(),
});

export const analyzeSystemSchema = z.object({
  systemName: z.string().trim().min(1).optional(),
  repositories: z.array(repositoryDescriptorSchema).default([]),
});
