import { repositoryService } from '../services/repositoryService.js';
import { githubService } from '../services/githubService.js';
import { indexingService } from '../services/indexingService.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { decrypt } from '../utils/encryption.js';

export const repositoryController = {
  /**
   * List all imported repositories for authenticated user
   */
  async list(req, res, next) {
    try {
      const result = await repositoryService.listUserRepositories(req.user._id, req.query);
      return successResponse(res, 200, 'Repositories retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  },

  /**
   * List accessible repositories directly from user's GitHub account
   */
  async getGitHubRepositories(req, res, next) {
    try {
      if (!req.user.encryptedGitHubToken) {
        return errorResponse(
          res,
          400,
          'GitHub account is not connected. Please connect your GitHub account in settings or log in via GitHub.'
        );
      }

      const token = decrypt(req.user.encryptedGitHubToken);
      const repos = await githubService.listUserRepositories(token, req.query);

      return successResponse(res, 200, 'GitHub repositories retrieved', {
        repositories: repos,
        count: repos.length,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Import a repository by GitHub URL or repo details
   */
  async importRepo(req, res, next) {
    try {
      const result = await repositoryService.importRepository(req.user, req.body);
      return successResponse(res, 201, 'Repository imported successfully', result);
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get single repository details by ID
   */
  async getById(req, res, next) {
    try {
      const repository = await repositoryService.getRepositoryById(req.params.id, req.user._id);
      return successResponse(res, 200, 'Repository details retrieved', { repository });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Delete imported repository and all related files, chunks, and sessions
   */
  async deleteRepo(req, res, next) {
    try {
      const result = await repositoryService.deleteRepository(req.params.id, req.user._id);
      return successResponse(res, 200, 'Repository deleted successfully', result);
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get file tree of an imported repository
   */
  async getFiles(req, res, next) {
    try {
      const result = await repositoryService.getRepositoryFiles(
        req.params.id,
        req.user._id,
        req.query
      );
      return successResponse(res, 200, 'Repository files retrieved', result);
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get repository statistics (languages, total files, chunks)
   */
  async getStats(req, res, next) {
    try {
      const stats = await repositoryService.getRepositoryStats(req.params.id, req.user._id);
      return successResponse(res, 200, 'Repository statistics retrieved', stats);
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get raw file content for a repository file
   */
  async getFileContent(req, res, next) {
    try {
      const { path } = req.query;
      const file = await repositoryService.fetchFileContent(req.params.id, path, req.user._id);
      return successResponse(res, 200, 'File content retrieved', file);
    } catch (error) {
      next(error);
    }
  },

  /**
   * Re-index repository endpoint (Phase 3 & 4 pipeline execution)
   */
  async indexRepo(req, res, next) {
    try {
      // Execute the indexing pipeline
      const result = await indexingService.indexRepository(req.params.id, req.user._id);

      return successResponse(res, 200, 'Repository indexed successfully', result);
    } catch (error) {
      next(error);
    }
  },
};
