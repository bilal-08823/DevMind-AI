import { Router } from 'express';
import { repositoryController } from '../controllers/repositoryController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  importRepoSchema,
  repoQuerySchema,
  repoIdParamSchema,
  repoFileContentQuerySchema,
} from '../validators/repositoryValidators.js';

const router = Router();

// Protect all repository endpoints
router.use(requireAuth);

// List imported repositories
router.get('/', validate(repoQuerySchema), repositoryController.list);

// List accessible repositories from GitHub account
router.get('/github/list', repositoryController.getGitHubRepositories);

// Import a new repository
router.post('/import', validate(importRepoSchema), repositoryController.importRepo);

// Get single repository details
router.get('/:id', validate(repoIdParamSchema), repositoryController.getById);

// Delete imported repository
router.delete('/:id', validate(repoIdParamSchema), repositoryController.deleteRepo);

// List files in repository
router.get('/:id/files', validate(repoIdParamSchema), repositoryController.getFiles);

// Get repository statistics
router.get('/:id/stats', validate(repoIdParamSchema), repositoryController.getStats);

// Fetch specific file content
router.get(
  '/:id/files/content',
  validate(repoFileContentQuerySchema),
  repositoryController.getFileContent
);

// Trigger re-indexing
router.post('/:id/index', validate(repoIdParamSchema), repositoryController.indexRepo);

export default router;
