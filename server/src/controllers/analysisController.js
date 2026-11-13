import { analysisService } from '../services/analysisService.js';
import { successResponse } from '../utils/response.js';

export const analysisController = {
  /**
   * Trigger code quality analysis
   */
  async runQuality(req, res, next) {
    try {
      const { repoId } = req.params;
      const analysis = await analysisService.runQualityAnalysis(repoId, req.user._id);
      return successResponse(res, 200, 'Code quality analysis completed', { analysis });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Trigger security vulnerability audit
   */
  async runSecurity(req, res, next) {
    try {
      const { repoId } = req.params;
      const analysis = await analysisService.runSecurityAnalysis(repoId, req.user._id);
      return successResponse(res, 200, 'Security audit completed', { analysis });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Retrieve analyses for repository
   */
  async getByRepo(req, res, next) {
    try {
      const { repoId } = req.params;
      const { type } = req.query;
      const analyses = await analysisService.getLatestAnalysis(repoId, req.user._id, type);
      return successResponse(res, 200, 'Analyses retrieved', { analyses });
    } catch (error) {
      next(error);
    }
  },
};
