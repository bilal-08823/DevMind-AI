import crypto from 'crypto';
import { Repository } from '../models/Repository.js';
import { RepositoryFile } from '../models/RepositoryFile.js';
import { CodeChunk } from '../models/CodeChunk.js';
import { ChatSession } from '../models/ChatSession.js';
import { Analysis } from '../models/Analysis.js';
import { Documentation } from '../models/Documentation.js';
import { githubService } from './githubService.js';
import { decrypt } from '../utils/encryption.js';

// Extension to language mapping
const SUPPORTED_EXTENSIONS = {
  '.js': 'JavaScript',
  '.jsx': 'JavaScript (React)',
  '.mjs': 'JavaScript',
  '.cjs': 'JavaScript',
  '.ts': 'TypeScript',
  '.tsx': 'TypeScript (React)',
  '.py': 'Python',
  '.java': 'Java',
  '.c': 'C',
  '.cpp': 'C++',
  '.cc': 'C++',
  '.cxx': 'C++',
  '.h': 'C/C++ Header',
  '.hpp': 'C++ Header',
  '.html': 'HTML',
  '.htm': 'HTML',
  '.css': 'CSS',
  '.scss': 'SCSS',
  '.json': 'JSON',
  '.md': 'Markdown',
};

// Ignore directories and patterns
const IGNORED_DIRECTORIES = [
  'node_modules',
  'dist',
  'build',
  'vendor',
  '.git',
  '.next',
  '.nuxt',
  'out',
  'coverage',
  'target',
  'bin',
  'obj',
  '.vscode',
  '.idea',
  'venv',
  '.env',
  '__pycache__',
];

const IGNORED_FILES = [
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'composer.lock',
  'Gemfile.lock',
  'Cargo.lock',
];

export const repositoryService = {
  /**
   * Determine file language or return null if unsupported
   */
  detectLanguage(filePath) {
    const lastDot = filePath.lastIndexOf('.');
    if (lastDot === -1) return null;
    const ext = filePath.slice(lastDot).toLowerCase();
    return SUPPORTED_EXTENSIONS[ext] || null;
  },

  /**
   * Filter whether a tree item is an eligible source file
   */
  isSupportedSourceFile(path, size = 0) {
    if (!path) return false;

    // Check directory path segments
    const segments = path.split('/');
    for (const segment of segments) {
      if (IGNORED_DIRECTORIES.includes(segment.toLowerCase())) {
        return false;
      }
    }

    // Check filename
    const filename = segments[segments.length - 1];
    if (IGNORED_FILES.includes(filename)) {
      return false;
    }

    // Ignore hidden dot files (except .gitignore, etc. if needed)
    if (filename.startsWith('.') && !['.env.example'].includes(filename)) {
      return false;
    }

    // Apply file size limits (max 500KB for indexing source files)
    if (size > 500 * 1024) {
      return false;
    }

    return Boolean(this.detectLanguage(path));
  },

  /**
   * List repositories owned by the user
   */
  async listUserRepositories(userId, { page = 1, limit = 20, search = '', status } = {}) {
    const query = { owner: userId };

    if (search && search.trim()) {
      const q = search.trim();
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { fullName: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }

    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [repositories, total] = await Promise.all([
      Repository.find(query).sort({ updatedAt: -1 }).skip(skip).limit(limit),
      Repository.countDocuments(query),
    ]);

    return {
      repositories,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  },

  /**
   * Retrieve single repository with ownership verification
   */
  async getRepositoryById(repoId, userId) {
    const repo = await Repository.findById(repoId);
    if (!repo) {
      const error = new Error('Repository not found.');
      error.statusCode = 404;
      throw error;
    }

    if (repo.owner.toString() !== userId.toString()) {
      const error = new Error('Access denied. You do not own this repository.');
      error.statusCode = 403;
      throw error;
    }

    return repo;
  },

  /**
   * Import a repository from GitHub
   */
  async importRepository(user, input) {
    let token = null;
    if (user.encryptedGitHubToken) {
      try {
        token = decrypt(user.encryptedGitHubToken);
      } catch (e) {
        console.warn('Failed to decrypt user GitHub token:', e.message);
      }
    }

    let owner = input.owner;
    let repo = input.repo;

    // Parse URL if provided
    if (input.repoUrl || (!owner && input.fullName)) {
      const parsed = githubService.parseGitHubUrl(input.repoUrl || input.fullName);
      if (parsed) {
        owner = parsed.owner;
        repo = parsed.repo;
      }
    }

    if (!owner || !repo) {
      const error = new Error('Could not identify GitHub repository owner and name from input.');
      error.statusCode = 400;
      throw error;
    }

    // Fetch repository metadata from GitHub
    const meta = await githubService.getRepositoryDetails(token, owner, repo);

    // Check if user already imported this repository
    let repository = await Repository.findOne({
      owner: user._id,
      githubRepoId: meta.githubRepoId,
    });

    if (repository) {
      // Update metadata
      repository.name = meta.name;
      repository.fullName = meta.fullName;
      repository.repoUrl = meta.repoUrl;
      repository.description = meta.description;
      repository.defaultBranch = meta.defaultBranch;
      repository.primaryLanguage = meta.primaryLanguage;
      await repository.save();
    } else {
      repository = await Repository.create({
        owner: user._id,
        githubRepoId: meta.githubRepoId,
        name: meta.name,
        fullName: meta.fullName,
        repoUrl: meta.repoUrl,
        description: meta.description,
        defaultBranch: meta.defaultBranch,
        primaryLanguage: meta.primaryLanguage,
        status: 'pending',
      });
    }

    // Fetch repository file tree from GitHub
    try {
      const treeData = await githubService.getRepositoryTree(
        token,
        owner,
        repo,
        repository.defaultBranch,
        true
      );

      // Filter supported source files
      const sourceFiles = (treeData.tree || []).filter(
        (item) => item.type === 'blob' && this.isSupportedSourceFile(item.path, item.size)
      );

      // Bulk upsert repository files
      if (sourceFiles.length > 0) {
        const bulkOps = sourceFiles.map((file) => ({
          updateOne: {
            filter: { repositoryId: repository._id, path: file.path },
            update: {
              $set: {
                repositoryId: repository._id,
                path: file.path,
                language: this.detectLanguage(file.path) || 'plaintext',
                sha: file.sha,
                contentHash: crypto.createHash('sha256').update(file.sha).digest('hex'),
                size: file.size || 0,
              },
            },
            upsert: true,
          },
        }));

        await RepositoryFile.bulkWrite(bulkOps);
      }

      // Update repository file counts
      const totalFilesCount = await RepositoryFile.countDocuments({ repositoryId: repository._id });
      repository.totalFiles = totalFilesCount;
      await repository.save();

      return {
        repository,
        filesImported: sourceFiles.length,
        totalFiles: totalFilesCount,
      };
    } catch (err) {
      console.warn(`File tree ingestion error for ${owner}/${repo}:`, err.message);
      // Return imported repository even if tree fetch had warnings (e.g. empty repo)
      return {
        repository,
        filesImported: 0,
        totalFiles: repository.totalFiles || 0,
      };
    }
  },

  /**
   * Delete repository and cascade deletion to all dependent collections
   */
  async deleteRepository(repoId, userId) {
    const repository = await this.getRepositoryById(repoId, userId);

    await Promise.all([
      Repository.findByIdAndDelete(repoId),
      RepositoryFile.deleteMany({ repositoryId: repoId }),
      CodeChunk.deleteMany({ repositoryId: repoId }),
      ChatSession.deleteMany({ repositoryId: repoId }),
      Analysis.deleteMany({ repositoryId: repoId }),
      Documentation.deleteMany({ repositoryId: repoId }),
    ]);

    return {
      deletedRepositoryId: repoId,
      name: repository.name,
    };
  },

  /**
   * Get file tree of an imported repository
   */
  async getRepositoryFiles(repoId, userId, { page = 1, limit = 50, search = '', language } = {}) {
    await this.getRepositoryById(repoId, userId);

    const query = { repositoryId: repoId };

    if (search && search.trim()) {
      query.path = { $regex: search.trim(), $options: 'i' };
    }

    if (language) {
      query.language = language;
    }

    const skip = (page - 1) * limit;

    const [files, total] = await Promise.all([
      RepositoryFile.find(query).sort({ path: 1 }).skip(skip).limit(limit),
      RepositoryFile.countDocuments(query),
    ]);

    return {
      files,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  },

  /**
   * Get repository stats and metrics
   */
  async getRepositoryStats(repoId, userId) {
    const repository = await this.getRepositoryById(repoId, userId);

    // Aggregate languages distribution across repository files
    const languageAggregation = await RepositoryFile.aggregate([
      { $match: { repositoryId: repository._id } },
      {
        $group: {
          _id: '$language',
          count: { $sum: 1 },
          totalBytes: { $sum: '$size' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const totalChunks = await CodeChunk.countDocuments({ repositoryId: repository._id });

    const languages = languageAggregation.map((item) => ({
      language: item._id,
      files: item.count,
      sizeBytes: item.totalBytes,
    }));

    return {
      repository,
      totalFiles: repository.totalFiles,
      totalChunks,
      languages,
      lastIndexedAt: repository.lastIndexedAt,
    };
  },

  /**
   * Fetch single file content from GitHub for an imported repository
   */
  async fetchFileContent(repoId, filePath, userId) {
    const repository = await this.getRepositoryById(repoId, userId);

    // Retrieve user token
    let token = null;
    const user = await repository.populate('owner');
    if (user.owner?.encryptedGitHubToken) {
      try {
        token = decrypt(user.owner.encryptedGitHubToken);
      } catch (e) {
        console.warn('Failed to decrypt token:', e.message);
      }
    }

    const parsed = githubService.parseGitHubUrl(repository.repoUrl);
    if (!parsed) {
      throw new Error('Invalid repository URL stored for repository.');
    }

    const file = await githubService.getFileContent(
      token,
      parsed.owner,
      parsed.repo,
      filePath,
      repository.defaultBranch
    );

    return file;
  },
};
