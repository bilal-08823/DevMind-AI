import { Repository } from '../models/Repository.js';
import { RepositoryFile } from '../models/RepositoryFile.js';
import { CodeChunk } from '../models/CodeChunk.js';
import { chunkingService } from './chunkingService.js';
import { geminiService } from './geminiService.js';
import { githubService } from './githubService.js';
import { decrypt } from '../utils/encryption.js';

export const indexingService = {
  /**
   * Run the end-to-end repository indexing pipeline:
   * Fetch content -> Chunk -> Embed -> Store in MongoDB Vector collection
   */
  async indexRepository(repositoryId, userId) {
    const repository = await Repository.findOne({ _id: repositoryId, owner: userId }).populate('owner');
    if (!repository) {
      const error = new Error('Repository not found or access denied.');
      error.statusCode = 404;
      throw error;
    }

    // Set indexing state
    repository.status = 'indexing';
    repository.indexingProgress = 0;
    repository.indexingError = null;
    await repository.save();

    try {
      // 1. Fetch all repository files discovered during import
      const files = await RepositoryFile.find({ repositoryId: repository._id });

      if (files.length === 0) {
        repository.status = 'indexed';
        repository.indexingProgress = 100;
        repository.lastIndexedAt = new Date();
        await repository.save();
        return {
          repositoryId: repository._id,
          status: 'indexed',
          totalFiles: 0,
          totalChunks: 0,
          indexingProgress: 100,
        };
      }

      // 2. Extract GitHub OAuth token if linked
      let token = null;
      if (repository.owner?.encryptedGitHubToken) {
        try {
          token = decrypt(repository.owner.encryptedGitHubToken);
        } catch (e) {
          console.warn('Failed to decrypt token:', e.message);
        }
      }

      const parsed = githubService.parseGitHubUrl(repository.repoUrl);
      const owner = parsed?.owner;
      const repo = parsed?.repo;

      let totalChunksCreated = 0;
      const totalFiles = files.length;

      // 3. Process each file
      for (let i = 0; i < totalFiles; i++) {
        const file = files[i];

        try {
          // Fetch raw file content
          let content = '';
          if (owner && repo) {
            const fileData = await githubService.getFileContent(
              token,
              owner,
              repo,
              file.path,
              repository.defaultBranch
            );
            content = fileData.content;
          }

          if (!content || !content.trim()) {
            continue;
          }

          // Split code into line-preserved chunks
          const chunks = chunkingService.chunkCode(file.path, content, file.language);

          // Ingestion with idempotency checking
          for (const chunk of chunks) {
            const existingChunk = await CodeChunk.findOne({
              repositoryId: repository._id,
              chunkHash: chunk.chunkHash,
            });

            if (existingChunk) {
              totalChunksCreated++;
              continue;
            }

            // Generate semantic embedding vector
            const embedding = await geminiService.generateEmbedding(
              `File: ${chunk.filePath}\nLanguage: ${chunk.language}\n${chunk.content}`
            );

            await CodeChunk.create({
              repositoryId: repository._id,
              fileId: file._id,
              filePath: chunk.filePath,
              language: chunk.language,
              content: chunk.content,
              startLine: chunk.startLine,
              endLine: chunk.endLine,
              embedding,
              chunkHash: chunk.chunkHash,
            });

            totalChunksCreated++;
          }
        } catch (fileErr) {
          console.warn(`[Indexing Pipeline] Could not index ${file.path}:`, fileErr.message);
        }

        // Update progress in increments
        const progress = Math.min(99, Math.round(((i + 1) / totalFiles) * 100));
        if (progress % 10 === 0 || i === totalFiles - 1) {
          await Repository.updateOne(
            { _id: repository._id },
            { $set: { indexingProgress: progress } }
          );
        }
      }

      const actualChunkCount = await CodeChunk.countDocuments({ repositoryId: repository._id });

      repository.status = 'indexed';
      repository.indexingProgress = 100;
      repository.totalChunks = actualChunkCount;
      repository.lastIndexedAt = new Date();
      await repository.save();

      return {
        repositoryId: repository._id,
        status: 'indexed',
        totalFiles,
        totalChunks: actualChunkCount,
        indexingProgress: 100,
      };
    } catch (err) {
      repository.status = 'failed';
      repository.indexingError = err.message;
      await repository.save();
      throw err;
    }
  },
};
