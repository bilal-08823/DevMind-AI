import { Router } from 'express';
import authRoutes from './authRoutes.js';
import repositoryRoutes from './repositoryRoutes.js';
import chatRoutes from './chatRoutes.js';
import analysisRoutes from './analysisRoutes.js';
import documentationRoutes from './documentationRoutes.js';
import { successResponse } from '../utils/response.js';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  return successResponse(res, 200, 'DevMind AI API is healthy', {
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Mount modules
router.use('/auth', authRoutes);
router.use('/repositories', repositoryRoutes);
router.use('/chat', chatRoutes);
router.use('/analysis', analysisRoutes);
router.use('/docs', documentationRoutes);

export default router;
