import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { setupTestDB, teardownTestDB } from './setup.js';
import { Repository } from '../src/models/Repository.js';
import { RepositoryFile } from '../src/models/RepositoryFile.js';
import { CodeChunk } from '../src/models/CodeChunk.js';
import { vectorService } from '../src/services/vectorService.js';

describe('Real GitHub Repository RAG Workflow Test', { timeout: 60000 }, () => {
  let userCookie;
  let userCsrf;
  let user;

  before(async () => {
    await setupTestDB();

    const regRes = await request(app).post('/api/auth/register').send({
      name: 'OpenSource Explorer',
      email: 'realrepo@example.com',
      password: 'Password123!',
    });
    userCookie = regRes.headers['set-cookie'];
    userCsrf = regRes.body.data.csrfToken;
    user = regRes.body.data.user;
  });

  after(async () => {
    await teardownTestDB();
  });

  it('should import, index, chunk and perform semantic retrieval on a real GitHub repository (expressjs/cookie-parser)', async () => {
    // 1. Import real GitHub repository
    console.log('[Test] Step 1: Importing real GitHub repository expressjs/cookie-parser...');
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf)
      .send({
        repoUrl: 'https://github.com/expressjs/cookie-parser',
      });

    assert.equal(importRes.status, 201);
    assert.equal(importRes.body.success, true);
    assert.equal(importRes.body.data.repository.name, 'cookie-parser');
    assert.equal(importRes.body.data.repository.fullName, 'expressjs/cookie-parser');
    assert.ok(importRes.body.data.filesImported >= 1);

    const repoId = importRes.body.data.repository.id;

    // Verify RepositoryFile records were created from real GitHub tree
    const realFiles = await RepositoryFile.find({ repositoryId: repoId });
    assert.ok(realFiles.length >= 1);
    const filePaths = realFiles.map((f) => f.path);
    assert.ok(filePaths.includes('index.js'));
    console.log(`[Test] Discovered ${realFiles.length} real source files:`, filePaths);

    // 2. Run Indexing Pipeline
    console.log('[Test] Step 2: Running indexing pipeline (chunking + embedding)...');
    const indexRes = await request(app)
      .post(`/api/repositories/${repoId}/index`)
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf);

    assert.equal(indexRes.status, 200);
    assert.equal(indexRes.body.success, true);
    assert.equal(indexRes.body.data.status, 'indexed');
    assert.ok(indexRes.body.data.totalChunks >= 1);

    // 3. Verify CodeChunks in database
    const chunks = await CodeChunk.find({ repositoryId: repoId });
    assert.ok(chunks.length >= 1);
    console.log(`[Test] Generated and persisted ${chunks.length} code chunks with embeddings.`);
    assert.equal(chunks[0].embedding.length, 768);
    assert.ok(chunks[0].content.length > 0);

    // 4. Perform semantic vector retrieval
    console.log('[Test] Step 3: Performing repository-filtered semantic retrieval...');
    const query = 'How does cookieParser parse signed cookies with secret?';
    const similarChunks = await vectorService.searchSimilarChunks(repoId, query, { topK: 3 });

    assert.ok(similarChunks.length >= 1);
    const retrievedPaths = similarChunks.map((c) => c.filePath);
    assert.ok(
      retrievedPaths.includes('index.js') ||
        retrievedPaths.includes('README.md') ||
        retrievedPaths.includes('package.json')
    );
    assert.ok(typeof similarChunks[0].startLine === 'number');
    assert.ok(typeof similarChunks[0].endLine === 'number');
    assert.ok(similarChunks[0].score > 0);
    console.log(`[Test] Top retrieved chunk: ${similarChunks[0].filePath} (L${similarChunks[0].startLine}-L${similarChunks[0].endLine}) with score ${similarChunks[0].score}`);

    // 5. Ask question via RAG Chat endpoint
    console.log('[Test] Step 4: Testing RAG Q&A endpoint with source citations...');
    const chatRes = await request(app)
      .post(`/api/chat/${repoId}`)
      .set('Cookie', userCookie)
      .set('X-CSRF-Token', userCsrf)
      .send({
        question: query,
      });

    assert.equal(chatRes.status, 200);
    assert.equal(chatRes.body.success, true);
    assert.ok(chatRes.body.data.answer);
    assert.ok(chatRes.body.data.citations.length >= 1);
    const citationPaths = chatRes.body.data.citations.map((c) => c.filePath);
    assert.ok(
      citationPaths.includes('index.js') ||
        citationPaths.includes('README.md') ||
        citationPaths.includes('package.json')
    );
    console.log('[Test] Citation verified:', chatRes.body.data.citations[0]);
  });
});
