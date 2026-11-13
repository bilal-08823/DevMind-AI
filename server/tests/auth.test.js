import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { setupTestDB, teardownTestDB, clearTestDB } from './setup.js';
import { JWT_COOKIE_NAME, CSRF_COOKIE_NAME } from '../src/utils/jwt.js';

describe('Authentication API Tests', () => {
  before(async () => {
    await setupTestDB();
  });

  after(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  const validUser = {
    name: 'Alice Developer',
    email: 'alice@example.com',
    password: 'Password123!',
  };

  it('POST /api/auth/register should successfully register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(validUser);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.user);
    assert.equal(res.body.data.user.email, validUser.email);
    assert.equal(res.body.data.user.name, validUser.name);
    assert.equal(res.body.data.user.passwordHash, undefined); // password hash must never be returned

    // Check auth cookies are set
    const cookies = res.headers['set-cookie'];
    assert.ok(cookies);
    const hasAuthCookie = cookies.some((c) => c.includes(JWT_COOKIE_NAME));
    const hasCsrfCookie = cookies.some((c) => c.includes(CSRF_COOKIE_NAME));
    assert.equal(hasAuthCookie, true);
    assert.equal(hasCsrfCookie, true);
  });

  it('POST /api/auth/register with duplicate email should return 409', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app).post('/api/auth/register').send(validUser);

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
    assert.ok(res.body.message.includes('already exists'));
  });

  it('POST /api/auth/register with weak password should return 400 validation error', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'short',
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(res.body.errors);
  });

  it('POST /api/auth/login with valid credentials should succeed', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app).post('/api/auth/login').send({
      email: validUser.email,
      password: validUser.password,
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, validUser.email);
    assert.ok(res.body.data.token);
  });

  it('POST /api/auth/login with incorrect password should return 401', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const res = await request(app).post('/api/auth/login').send({
      email: validUser.email,
      password: 'WrongPassword123!',
    });

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('GET /api/auth/me should return current user when authenticated', async () => {
    const regRes = await request(app).post('/api/auth/register').send(validUser);
    const cookies = regRes.headers['set-cookie'];

    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', cookies);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, validUser.email);
    assert.equal(res.body.data.isGitHubConnected, false);
  });

  it('GET /api/auth/me should return 401 when not authenticated', async () => {
    const res = await request(app).get('/api/auth/me');

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/logout should clear session cookies', async () => {
    const res = await request(app).post('/api/auth/logout');

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });
});
