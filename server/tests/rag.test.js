import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { setupTestDB, teardownTestDB, clearTestDB } from './setup.js';
import { githubService } from '../src/services/githubService.js';
import { chunkingService } from '../src/services/chunkingService.js';
import { geminiService } from '../src/services/geminiService.js';
import { vectorService } from '../src/services/vectorService.js';
import { Repository } from '../src/models/Repository.js';
import { RepositoryFile } from '../src/models/RepositoryFile.js';
import { CodeChunk } from '../src/models/CodeChunk.js';
import { ChatSession } from '../src/models/ChatSession.js';

describe('RAG Pipeline & Indexing Integration Tests', () => {
  let userCookie;
  let userCsrf;
  let user;

  before(async () => {
    await setupTestDB();
  });

  after(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    const regRes = await request(app).post('/api/auth/register').send({
      name: 'RAG Developer',
      email: 'rag@example.com',
      password: 'Password123!',
    });
    userCookie = regRes.headers['set-cookie'];
    userCsrf = regRes.body.data.csrfToken;
    user = regRes.body.data.user;

    // Mock githubService methods
    githubService.getRepositoryDetails = async (token, owner, repo) => ({
      githubRepoId: 99881122,
      name: repo,
      fullName: `${owner}/${repo}`,
      owner,
      repoUrl: `https://github.com/${owner}/${repo}`,
      description: 'Micro repo for RAG testing',
      defaultBranch: 'main',
      primaryLanguage: 'JavaScript',
      isPrivate: false,
    });

    githubService.getRepositoryTree = async () => ({
      tree: [
        { path: 'src/auth/jwt.js', type: 'blob', sha: 'sha-jwt', size: 500 },
        { path: 'src/db/connection.js', type: 'blob', sha: 'sha-db', size: 400 },
      ],
    });

    githubService.getFileContent = async (token, owner, repo, path) => {
      if (path.includes('jwt.js')) {
        return {
          content: `// JSON Web Token authentication module
import jwt from 'jsonwebtoken';

export function signToken(payload, secret) {
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

export function verifyToken(token, secret) {
  try {
    return jwt.verify(token, secret);
  } catch (err) {
    return null;
  }
}`,
          sha: 'sha-jwt',
          size: 280,
          path,
        };
      }

      return {
        content: `// Database connection module
import mongoose from 'mongoose';

export async function connectDB(uri) {
  return mongoose.connect(uri);
}`,
        sha: 'sha-db',
        size: 140,
        path,
      };
    };
  });

  it('chunkingService should chunk code preserving lines and generating chunk hashes', () => {
    const code = `line 1\nline 2\nline 3\nline 4\nline 5\nline 6\nline 7\nline 8\nline 9\nline 10`;
    const chunks = chunkingService.chunkCode('src/example.js', code, 'JavaScript', {
      maxLines: 5,
      overlapLines: 2,
      minChunkLength: 5,
    });

    assert.ok(chunks.length >= 2);
    assert.equal(chunks[0].startLine, 1);
    assert.equal(chunks[0].endLine, 5);
    assert.equal(chunks[0].filePath, 'src/example.js');
    assert.ok(chunks[0].chunkHash);
    assert.equal(chunks[0].chunkHash.length, 64);
  });

  it('geminiService should generate 768-dimensional normalized embedding vectors', async () => {
    const embedding = await geminiService.generateEmbedding('JSON Web Token authentication flow');
    assert.equal(Array.isArray(embedding), true);
    assert.equal(embedding.length, 768);

    // Verify L2 norm is approximately 1.0
    const norm = Math.sqrt(embedding.reduce((acc, val) => acc + val * val, 0));
    assert.ok(Math.abs(norm - 1.0) < 0.01);
  });

  it('POST /api/repositories/:id/index should run the indexing pipeline and persist vector chunks', async () => {
    // 1. Import repository first
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf)
      .send({ repoUrl: 'https://github.com/test-org/rag-sample' });

    const repoId = importRes.body.data.repository.id;

    // 2. Trigger indexing
    const indexRes = await request(app)
      .post(`/api/repositories/${repoId}/index`)
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf);

    assert.equal(indexRes.status, 200);
    assert.equal(indexRes.body.success, true);
    assert.equal(indexRes.body.data.status, 'indexed');
    assert.ok(indexRes.body.data.totalChunks > 0);

    // 3. Verify chunks stored in MongoDB
    const chunks = await CodeChunk.find({ repositoryId: repoId });
    assert.ok(chunks.length > 0);
    assert.equal(chunks[0].embedding.length, 768);
    assert.ok(chunks[0].startLine >= 1);
    assert.ok(chunks[0].endLine >= chunks[0].startLine);

    // 4. Verify repository status in MongoDB
    const repoInDb = await Repository.findById(repoId);
    assert.equal(repoInDb.status, 'indexed');
    assert.equal(repoInDb.indexingProgress, 100);
    assert.ok(repoInDb.lastIndexedAt);
  });

  it('vectorService should perform repository-filtered semantic retrieval', async () => {
    // Import and index repo
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf)
      .send({ repoUrl: 'https://github.com/test-org/rag-sample' });

    const repoId = importRes.body.data.repository.id;
    await request(app)
      .post(`/api/repositories/${repoId}/index`)
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf);

    // Query for JWT authentication
    const results = await vectorService.searchSimilarChunks(repoId, 'where is jwt token signing implemented?', {
      topK: 2,
    });

    assert.ok(results.length > 0);
    // The top retrieved chunk should be src/auth/jwt.js
    assert.ok(results[0].filePath.includes('jwt.js'));
    assert.ok(results[0].score > 0);
    assert.ok(results[0].content.includes('signToken'));
  });

  it('POST /api/chat/:repoId should answer question with verifiable source citations', async () => {
    // Import and index repo
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf)
      .send({ repoUrl: 'https://github.com/test-org/rag-sample' });

    const repoId = importRes.body.data.repository.id;
    await request(app)
      .post(`/api/repositories/${repoId}/index`)
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf);

    // Ask Question
    const chatRes = await request(app)
      .post(`/api/chat/${repoId}`)
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf)
      .send({
        question: 'Explain how JWT authentication and token verification is implemented.',
      });

    assert.equal(chatRes.status, 200);
    assert.equal(chatRes.body.success, true);
    assert.ok(chatRes.body.data.answer);
    assert.ok(chatRes.body.data.sessionId);
    assert.ok(Array.isArray(chatRes.body.data.citations));
    assert.ok(chatRes.body.data.citations.length > 0);

    const citation = chatRes.body.data.citations[0];
    assert.ok(citation.filePath);
    assert.ok(typeof citation.startLine === 'number');
    assert.ok(typeof citation.endLine === 'number');
    assert.ok(citation.snippet);

    // Verify conversation stored in ChatSession
    const sessionInDb = await ChatSession.findById(chatRes.body.data.sessionId);
    assert.ok(sessionInDb);
    assert.equal(sessionInDb.messages.length, 2);
    assert.equal(sessionInDb.messages[0].role, 'user');
    assert.equal(sessionInDb.messages[1].role, 'assistant');
    assert.ok(sessionInDb.messages[1].citations.length > 0);
  });

  it('POST /api/chat/:repoId should return 400 if repository is not indexed yet', async () => {
    // Create un-indexed repository
    const repo = await Repository.create({
      owner: user.id,
      githubRepoId: 55443322,
      name: 'unindexed-repo',
      fullName: 'owner/unindexed-repo',
      repoUrl: 'https://github.com/owner/unindexed-repo',
      status: 'pending',
      totalChunks: 0,
    });

    const res = await request(app)
      .post(`/api/chat/${repo._id}`)
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf)
      .send({
        question: 'What does this project do?',
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(res.body.message.includes('has not been indexed yet'));
  });

  it('GET /api/chat/sessions should return user sessions', async () => {
    // Import and index repo
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf)
      .send({ repoUrl: 'https://github.com/test-org/rag-sample' });

    const repoId = importRes.body.data.repository.id;
    await request(app)
      .post(`/api/repositories/${repoId}/index`)
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf);

    // Ask Question
    await request(app)
      .post(`/api/chat/${repoId}`)
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf)
      .send({ question: 'Where is database connection configured?' });

    const res = await request(app)
      .get(`/api/chat/sessions?repoId=${repoId}`)
      .set('Cookie', userCookie);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.sessions.length >= 1);
  });
});
