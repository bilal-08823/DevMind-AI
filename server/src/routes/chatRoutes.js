import { Router } from 'express';
import { chatController } from '../controllers/chatController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { askQuestionSchema, sessionIdParamSchema } from '../validators/chatValidators.js';

const router = Router();

// Protect all chat endpoints
router.use(requireAuth);

// Ask question about repository using RAG
router.post('/:repoId', validate(askQuestionSchema), chatController.ask);

// Chat sessions management
router.get('/sessions', chatController.getSessions);
router.get('/sessions/:id', validate(sessionIdParamSchema), chatController.getSessionById);
router.delete('/sessions/:id', validate(sessionIdParamSchema), chatController.deleteSession);

export default router;
