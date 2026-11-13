import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const importRepoSchema = z.object({
  body: z
    .object({
      repoUrl: z.string().trim().optional(),
      owner: z.string().trim().optional(),
      repo: z.string().trim().optional(),
      githubRepoId: z.number().optional(),
      name: z.string().trim().optional(),
      fullName: z.string().trim().optional(),
      defaultBranch: z.string().trim().optional(),
      description: z.string().trim().optional(),
      primaryLanguage: z.string().trim().optional(),
    })
    .refine((data) => Boolean(data.repoUrl || (data.owner && data.repo) || data.githubRepoId), {
      message: 'Either repoUrl, or owner and repo, or githubRepoId must be provided.',
      path: ['repoUrl'],
    }),
});

export const repoQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    search: z.string().trim().optional().default(''),
    status: z.enum(['pending', 'indexing', 'indexed', 'failed']).optional(),
  }),
});

export const repoIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid repository ID format'),
  }),
});

export const repoFileContentQuerySchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid repository ID format'),
  }),
  query: z.object({
    path: z.string().min(1, 'File path is required'),
  }),
});
