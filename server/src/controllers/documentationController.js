import { documentationService } from '../services/documentationService.js';
import { successResponse } from '../utils/response.js';

export const documentationController = {
  /**
   * Generate README markdown
   */
  async generateReadme(req, res, next) {
    try {
      const { repoId } = req.params;
      const documentation = await documentationService.generateReadme(repoId, req.user._id);
      return successResponse(res, 200, 'README generated successfully', { documentation });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Generate API Documentation
   */
  async generateApi(req, res, next) {
    try {
      const { repoId } = req.params;
      const documentation = await documentationService.generateApiDocs(repoId, req.user._id);
      return successResponse(res, 200, 'API documentation generated successfully', { documentation });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Retrieve generated documentation
   */
  async getByRepo(req, res, next) {
    try {
      const { repoId } = req.params;
      const { type } = req.query;
      const documentation = await documentationService.getDocumentation(repoId, req.user._id, type);
      return successResponse(res, 200, 'Documentation retrieved', { documentation });
    } catch (error) {
      next(error);
    }
  },
};
