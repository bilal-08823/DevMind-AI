import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { setupTestDB, teardownTestDB, clearTestDB } from './setup.js';
import { githubService } from '../src/services/githubService.js';
import { Repository } from '../src/models/Repository.js';
import { RepositoryFile } from '../src/models/RepositoryFile.js';
import { User } from '../src/models/User.js';

describe('Repository Integration API Tests', () => {
  let user1Cookie;
  let user1Csrf;
  let user2Cookie;
  let user2Csrf;
  let user1;
  let user2;

  before(async () => {
    await setupTestDB();
  });

  after(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    // Register user 1
    const res1 = await request(app).post('/api/auth/register').send({
      name: 'Dev User 1',
      email: 'user1@example.com',
      password: 'Password123!',
    });
    user1Cookie = res1.headers['set-cookie'];
    user1Csrf = res1.body.data.csrfToken;
    user1 = res1.body.data.user;

    // Register user 2
    const res2 = await request(app).post('/api/auth/register').send({
      name: 'Dev User 2',
      email: 'user2@example.com',
      password: 'Password123!',
    });
    user2Cookie = res2.headers['set-cookie'];
    user2Csrf = res2.body.data.csrfToken;
    user2 = res2.body.data.user;

    // Mock githubService methods
    githubService.getRepositoryDetails = async (token, owner, repo) => {
      return {
        githubRepoId: 12345678,
        name: repo,
        fullName: `${owner}/${repo}`,
        owner,
        repoUrl: `https://github.com/${owner}/${repo}`,
        description: 'Test repository for DevMind AI',
        defaultBranch: 'main',
        primaryLanguage: 'JavaScript',
        isPrivate: false,
        size: 1024,
        stars: 42,
        forks: 5,
      };
    };

    githubService.getRepositoryTree = async (token, owner, repo, branch, recursive) => {
      return {
        commitSha: 'commit-sha-123',
        treeSha: 'tree-sha-456',
        truncated: false,
        tree: [
          { path: 'src/index.js', type: 'blob', sha: 'sha-index', size: 1200 },
          { path: 'src/components/App.jsx', type: 'blob', sha: 'sha-app', size: 2400 },
          { path: 'package.json', type: 'blob', sha: 'sha-pkg', size: 800 },
          { path: 'README.md', type: 'blob', sha: 'sha-readme', size: 600 },
          { path: 'node_modules/bad/index.js', type: 'blob', sha: 'sha-ignored', size: 500 }, // should be ignored
          { path: 'package-lock.json', type: 'blob', sha: 'sha-lock', size: 5000 }, // should be ignored
        ],
      };
    };

    githubService.getFileContent = async (token, owner, repo, path, ref) => {
      return {
        content: `console.log("Hello from ${path}");`,
        sha: 'sha-file-content',
        size: 35,
        path,
      };
    };
  });

  it('GET /api/repositories without authentication should return 401', async () => {
    const res = await request(app).get('/api/repositories');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('POST /api/repositories/import without required body should return 400', async () => {
    const res = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf)
      .send({});

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('POST /api/repositories/import should successfully import repo and index source files', async () => {
    const res = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf)
      .send({
        repoUrl: 'https://github.com/facebook/react',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.repository);
    assert.equal(res.body.data.repository.name, 'react');
    assert.equal(res.body.data.repository.fullName, 'facebook/react');
    // Only src/index.js, src/components/App.jsx, package.json, README.md should be imported (4 files)
    assert.equal(res.body.data.filesImported, 4);

    // Verify files stored in DB
    const files = await RepositoryFile.find({ repositoryId: res.body.data.repository.id });
    assert.equal(files.length, 4);
    const paths = files.map((f) => f.path);
    assert.ok(paths.includes('src/index.js'));
    assert.ok(paths.includes('src/components/App.jsx'));
    assert.ok(paths.includes('package.json'));
    assert.ok(paths.includes('README.md'));
    assert.equal(paths.includes('node_modules/bad/index.js'), false);
    assert.equal(paths.includes('package-lock.json'), false);
  });

  it('GET /api/repositories should list imported repositories for user', async () => {
    // Import repo first
    await request(app)
      .post('/api/repositories/import')
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf)
      .send({ repoUrl: 'https://github.com/facebook/react' });

    const res = await request(app)
      .get('/api/repositories')
      .set('Cookie', user1Cookie);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.repositories.length, 1);
    assert.equal(res.body.data.repositories[0].name, 'react');
    assert.equal(res.body.data.pagination.total, 1);
  });

  it('GET /api/repositories/:id should return details for owner and 403 for other users', async () => {
    // User 1 imports repo
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf)
      .send({ repoUrl: 'https://github.com/facebook/react' });

    const repoId = importRes.body.data.repository.id;

    // User 1 requests details -> 200
    const ownerRes = await request(app)
      .get(`/api/repositories/${repoId}`)
      .set('Cookie', user1Cookie);

    assert.equal(ownerRes.status, 200);
    assert.equal(ownerRes.body.data.repository.fullName, 'facebook/react');

    // User 2 requests User 1's repo -> 403 Forbidden
    const trespasserRes = await request(app)
      .get(`/api/repositories/${repoId}`)
      .set('Cookie', user2Cookie);

    assert.equal(trespasserRes.status, 403);
    assert.equal(trespasserRes.body.success, false);
    assert.ok(trespasserRes.body.message.includes('Access denied'));
  });

  it('GET /api/repositories/:id/files should return repository files list', async () => {
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf)
      .send({ repoUrl: 'https://github.com/facebook/react' });

    const repoId = importRes.body.data.repository.id;

    const res = await request(app)
      .get(`/api/repositories/${repoId}/files`)
      .set('Cookie', user1Cookie);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.files.length, 4);
  });

  it('GET /api/repositories/:id/stats should aggregate language metrics', async () => {
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf)
      .send({ repoUrl: 'https://github.com/facebook/react' });

    const repoId = importRes.body.data.repository.id;

    const res = await request(app)
      .get(`/api/repositories/${repoId}/stats`)
      .set('Cookie', user1Cookie);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.totalFiles, 4);
    assert.ok(Array.isArray(res.body.data.languages));
    assert.ok(res.body.data.languages.length > 0);
  });

  it('GET /api/repositories/:id/files/content should retrieve single file content', async () => {
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf)
      .send({ repoUrl: 'https://github.com/facebook/react' });

    const repoId = importRes.body.data.repository.id;

    const res = await request(app)
      .get(`/api/repositories/${repoId}/files/content?path=src/index.js`)
      .set('Cookie', user1Cookie);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.content.includes('Hello from src/index.js'));
  });

  it('DELETE /api/repositories/:id should delete repository and cascade deletion to files', async () => {
    const importRes = await request(app)
      .post('/api/repositories/import')
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf)
      .send({ repoUrl: 'https://github.com/facebook/react' });

    const repoId = importRes.body.data.repository.id;

    // User 2 cannot delete User 1's repo
    const failDelete = await request(app)
      .delete(`/api/repositories/${repoId}`)
      .set('Cookie', user2Cookie)
      .set('X-CSRF-Token', user2Csrf);
    assert.equal(failDelete.status, 403);

    // User 1 deletes repo
    const successDelete = await request(app)
      .delete(`/api/repositories/${repoId}`)
      .set('Cookie', user1Cookie)
      .set('X-CSRF-Token', user1Csrf);
    assert.equal(successDelete.status, 200);

    // Ensure repository document is gone
    const repoInDb = await Repository.findById(repoId);
    assert.equal(repoInDb, null);

    // Ensure repository files are cascaded deleted
    const filesInDb = await RepositoryFile.find({ repositoryId: repoId });
    assert.equal(filesInDb.length, 0);
  });

  it('GET /api/auth/github/callback should exchange code and link GitHub account', async () => {
    githubService.exchangeCodeForToken = async (code) => {
      assert.equal(code, 'mock_oauth_code_123');
      return { accessToken: 'gho_mock_access_token_abc123' };
    };

    githubService.getAuthenticatedUserProfile = async (token) => {
      assert.equal(token, 'gho_mock_access_token_abc123');
      return {
        id: '99887766',
        login: 'octocat',
        name: 'The Octocat',
        email: 'octocat@github.com',
        avatarUrl: 'https://avatars.githubusercontent.com/u/99887766',
      };
    };

    const res = await request(app)
      .get('/api/auth/github/callback?code=mock_oauth_code_123')
      .set('Accept', 'application/json');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.githubUsername, 'octocat');

    // Verify user in DB has encrypted token stored
    const userInDb = await User.findOne({ githubId: '99887766' }).select('+encryptedGitHubToken');
    assert.ok(userInDb);
    assert.ok(userInDb.encryptedGitHubToken);
    assert.equal(userInDb.encryptedGitHubToken.includes(':'), true); // iv:authTag:cipher
  });
});
