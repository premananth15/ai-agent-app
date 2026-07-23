import { z } from 'zod';

export const explainSystemSchema = z.object({
  question: z.string().trim().min(1),
  system: z.object({
    systemName: z.string().trim().min(1),
    repositories: z.array(
      z.object({
        name: z.string().trim().min(1),
        path: z.string().trim().min(1),
        aliases: z.array(z.string().trim().min(1)).optional(),
      }),
    ).default([]),
  }),
});
