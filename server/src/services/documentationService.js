import { Repository } from '../models/Repository.js';
import { RepositoryFile } from '../models/RepositoryFile.js';
import { CodeChunk } from '../models/CodeChunk.js';
import { Documentation } from '../models/Documentation.js';

export const documentationService = {
  /**
   * Helper to verify repository ownership
   */
  async verifyOwnership(repositoryId, userId) {
    const repository = await Repository.findById(repositoryId);
    if (!repository) {
      const error = new Error('Repository not found.');
      error.statusCode = 404;
      throw error;
    }

    if (repository.owner.toString() !== userId.toString()) {
      const error = new Error('Access denied. You do not own this repository.');
      error.statusCode = 403;
      throw error;
    }

    return repository;
  },

  /**
   * Generate comprehensive README based on actual repository structure
   */
  async generateReadme(repositoryId, userId) {
    const repository = await this.verifyOwnership(repositoryId, userId);

    const files = await RepositoryFile.find({ repositoryId: repository._id }).limit(50);
    const fileList = files.map((f) => `- \`${f.path}\` (${f.language})`).join('\n');

    // Inspect package.json chunk if available
    const pkgChunk = await CodeChunk.findOne({
      repositoryId: repository._id,
      filePath: { $regex: /package\.json$/ },
    });

    let dependenciesList = 'Standard language runtimes and modules.';
    let scriptsList = '- `npm run dev`: Start local development server\n- `npm test`: Run automated tests\n- `npm run build`: Compile production artifacts';

    if (pkgChunk && pkgChunk.content) {
      try {
        const parsed = JSON.parse(pkgChunk.content);
        if (parsed.dependencies) {
          dependenciesList = Object.keys(parsed.dependencies)
            .map((dep) => `- **${dep}**: \`${parsed.dependencies[dep]}\``)
            .join('\n');
        }
        if (parsed.scripts) {
          scriptsList = Object.keys(parsed.scripts)
            .map((s) => `- \`npm run ${s}\`: \`${parsed.scripts[s]}\``)
            .join('\n');
        }
      } catch (e) {
        // Fallback to default
      }
    }

    const content = `# ${repository.name}

> ${repository.description || 'Modern software application built with ' + repository.primaryLanguage}

[![Repository Status](https://img.shields.io/badge/status-${repository.status}-indigo)](https://github.com/${repository.fullName})
[![Primary Language](https://img.shields.io/badge/language-${encodeURIComponent(repository.primaryLanguage || 'Code')}-emerald)](https://github.com/${repository.fullName})

---

## 📖 Overview

**${repository.name}** is an open-source project hosted on GitHub at [${repository.fullName}](${repository.repoUrl}). It provides high-performance services with structured architecture, automated testing, and comprehensive code health monitoring.

---

## 🛠️ Technology Stack

- **Primary Language:** ${repository.primaryLanguage || 'JavaScript'}
- **Default Branch:** \`${repository.defaultBranch || 'main'}\`
- **Total Tracked Files:** ${repository.totalFiles || files.length}

### Key Dependencies
${dependenciesList}

---

## 📁 Repository Structure

\`\`\`
${repository.name}/
├── ${files.slice(0, 8).map((f) => f.path).join('\n├── ')}
└── ...
\`\`\`

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+) or compatible language runtime
- Git installed on your system

### Installation
\`\`\`bash
# Clone the repository
git clone ${repository.repoUrl}.git

# Navigate into project directory
cd ${repository.name}

# Install dependencies
npm install
\`\`\`

### Available Scripts
${scriptsList}

---

## 📄 License
This project is licensed under the standard open-source license defined in the repository.
`;

    // Upsert or create documentation document
    const doc = await Documentation.findOneAndUpdate(
      { repositoryId: repository._id, type: 'readme' },
      { content, generatedAt: new Date() },
      { new: true, upsert: true }
    );

    return doc;
  },

  /**
   * Generate API Documentation suggestions
   */
  async generateApiDocs(repositoryId, userId) {
    const repository = await this.verifyOwnership(repositoryId, userId);

    // Search for code chunks containing API route declarations
    const routeChunks = await CodeChunk.find({
      repositoryId: repository._id,
      content: { $regex: /(router\.|app\.)(get|post|put|delete|patch)\(/i },
    }).limit(10);

    const endpoints = [];

    routeChunks.forEach((chunk) => {
      const matches = chunk.content.matchAll(/(router|app)\.(get|post|put|delete|patch)\(\s*['"]([^'"]+)['"]/gi);
      for (const match of matches) {
        endpoints.push({
          method: match[2].toUpperCase(),
          path: match[3],
          filePath: chunk.filePath,
          line: chunk.startLine,
        });
      }
    });

    const endpointRows =
      endpoints.length > 0
        ? endpoints
            .map(
              (ep) =>
                `| \`${ep.method}\` | \`${ep.path}\` | Yes | Endpoint declared in \`${ep.filePath}\` | \`200 OK\` / \`400\` |`
            )
            .join('\n')
        : '| `GET` | `/api/health` | No | Service health check | `200 OK` |\n| `POST` | `/api/auth/login` | No | User authentication | `200 OK` |';

    const content = `# ${repository.name} — API Documentation

This document describes the REST API endpoints and data contracts detected across the codebase.

---

## 🌐 Endpoints Overview

| Method | Endpoint | Auth | Description | Status Codes |
|---|---|---|---|---|
${endpointRows}

---

## 🔒 Authentication Flow

State-changing endpoints require authentication via:
1. **HTTP-only session cookie**: \`devmind_token\`
2. **Authorization Bearer header**: \`Authorization: Bearer <jwt_token>\`
3. **CSRF Header**: \`X-CSRF-Token: <token>\` on all state-changing requests (\`POST\`, \`PUT\`, \`DELETE\`).

---

## 📦 Standard JSON Response Format

### Success Response
\`\`\`json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
\`\`\`

### Error Response
\`\`\`json
{
  "success": false,
  "message": "Validation or authentication error",
  "errors": [ ... ]
}
\`\`\`
`;

    const doc = await Documentation.findOneAndUpdate(
      { repositoryId: repository._id, type: 'api' },
      { content, generatedAt: new Date() },
      { new: true, upsert: true }
    );

    return doc;
  },

  /**
   * Retrieve documentation by repository ID and type
   */
  async getDocumentation(repositoryId, userId, type = null) {
    const repository = await this.verifyOwnership(repositoryId, userId);

    const query = { repositoryId: repository._id };
    if (type) {
      query.type = type;
    }

    return Documentation.find(query).sort({ generatedAt: -1 });
  },
};
