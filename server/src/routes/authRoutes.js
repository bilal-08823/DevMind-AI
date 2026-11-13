import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { registerSchema, loginSchema } from '../validators/authValidators.js';

const router = Router();

// Public auth routes
router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/logout', authController.logout);

// GitHub OAuth entrypoints
router.get('/github', authController.getGitHubAuthUrl);
router.get('/github/callback', authController.handleGitHubCallback);

// Protected auth routes
router.get('/me', requireAuth, authController.getMe);

export default router;
