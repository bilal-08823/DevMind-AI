import { Router } from 'express';
import { analysisController } from '../controllers/analysisController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Protect all analysis routes
router.use(requireAuth);

router.post('/:repoId/quality', analysisController.runQuality);
router.post('/:repoId/security', analysisController.runSecurity);
router.get('/:repoId', analysisController.getByRepo);

export default router;
