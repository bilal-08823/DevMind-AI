import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { setupTestDB, teardownTestDB, clearTestDB } from './setup.js';
import { Repository } from '../src/models/Repository.js';
import { RepositoryFile } from '../src/models/RepositoryFile.js';
import { CodeChunk } from '../src/models/CodeChunk.js';
import { Analysis } from '../src/models/Analysis.js';
import { Documentation } from '../src/models/Documentation.js';

describe('Code Review & Documentation Generator API Tests', () => {
  let user1Cookie;
  let user1Csrf;
  let user2Cookie;
  let user2Csrf;
  let user1;
  let user2;
  let repo;

  before(async () => {
    await setupTestDB();
  });

  after(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    const reg1 = await request(app).post('/api/auth/register').send({
      name: 'Auditor One',
      email: 'auditor1@example.com',
      password: 'Password123!',
    });
    user1Cookie = reg1.headers['set-cookie'];
    user1Csrf = reg1.body.data.csrfToken;
    user1 = reg1.body.data.user;

    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Auditor Two',
      email: 'auditor2@example.com',
      password: 'Password123!',
    });
    user2Cookie = reg2.headers['set-cookie'];
    user2Csrf = reg2.body.data.csrfToken;
    user2 = reg2.body.data.user;

    // Create repository owned by User 1
    repo = await Repository.create({
      owner: user1.id,
      githubRepoId: 887766,
      name: 'audit-target',
      fullName: 'org/audit-target',
      repoUrl: 'https://github.com/org/audit-target',
      status: 'indexed',
      totalFiles: 2,
      totalChunks: 2,
    });

    // Create chunks with simulated issues
    await CodeChunk.create([
      {
        repositoryId: repo._id,
        fileId: repo._id,
        filePath: 'src/vuln.js',
        language: 'JavaScript',
        content: `function runUserCommand(input) {\n  eval(input);\n  console.log("executed", input);\n}`,
        startLine: 1,
        endLine: 4,
        chunkHash: 'hash-vuln',
        embedding: new Array(768).fill(0.1),
      },
      {
        repositoryId: repo._id,
        fileId: repo._id,
        filePath: 'src/routes.js',
        language: 'JavaScript',
        content: `router.get('/api/users', getUsers);\nrouter.post('/api/users', createUser);`,
        startLine: 1,
        endLine: 3,
        chunkHash: 'hash-routes',
        embedding: new Array(768).fill(0.2),
      },
    ]);
  });

  it('POST /api/analysis/:repoId/quality should execute code quality audit', async () => {
    const res = await request(app)
      .post(`/api/analysis/${repo._id}/quality`)
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.analysis);
    assert.equal(res.body.data.analysis.type, 'quality');
    assert.ok(typeof res.body.data.analysis.score === 'number');
    assert.ok(Array.isArray(res.body.data.analysis.findings));
    assert.ok(res.body.data.analysis.findings.length > 0);

    const finding = res.body.data.analysis.findings[0];
    assert.ok(finding.title);
    assert.ok(finding.severity);
    assert.ok(finding.filePath);
    assert.ok(finding.whyItMatters);
    assert.ok(finding.recommendedFix);
  });

  it('POST /api/analysis/:repoId/security should detect security vulnerabilities', async () => {
    const res = await request(app)
      .post(`/api/analysis/${repo._id}/security`)
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.analysis.type, 'security');

    // Should detect the eval() statement from src/vuln.js
    const evalFinding = res.body.data.analysis.findings.find((f) =>
      f.title.toLowerCase().includes('eval')
    );
    assert.ok(evalFinding);
    assert.equal(evalFinding.severity, 'critical');
    assert.equal(evalFinding.filePath, 'src/vuln.js');
  });

  it('GET /api/analysis/:repoId should deny access to unauthorized users (403)', async () => {
    const res = await request(app)
      .get(`/api/analysis/${repo._id}`)
      .set('Cookie', user2Cookie);

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  it('POST /api/docs/:repoId/readme should generate complete README markdown', async () => {
    const res = await request(app)
      .post(`/api/docs/${repo._id}/readme`)
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.documentation);
    assert.equal(res.body.data.documentation.type, 'readme');
    assert.ok(res.body.data.documentation.content.includes('# audit-target'));
    assert.ok(res.body.data.documentation.content.includes('## 📁 Repository Structure'));
  });

  it('POST /api/docs/:repoId/api should generate API documentation table', async () => {
    const res = await request(app)
      .post(`/api/docs/${repo._id}/api`)
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.documentation);
    assert.equal(res.body.data.documentation.type, 'api');
    assert.ok(res.body.data.documentation.content.includes('/api/users'));
  });

  it('GET /api/docs/:repoId should return saved documentation', async () => {
    await request(app)
      .post(`/api/docs/${repo._id}/readme`)
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf);

    const res = await request(app)
      .get(`/api/docs/${repo._id}`)
      .set('Cookie', user1Cookie);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.documentation.length >= 1);
  });
});
