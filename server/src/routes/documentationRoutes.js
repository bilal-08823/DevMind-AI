import { Router } from 'express';
import { documentationController } from '../controllers/documentationController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Protect all documentation endpoints
router.use(requireAuth);

router.post('/:repoId/readme', documentationController.generateReadme);
router.post('/:repoId/api', documentationController.generateApi);
router.get('/:repoId', documentationController.getByRepo);

export default router;
