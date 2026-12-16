import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import createApp from '../src/app.js';
import { signAccessToken } from '../src/utils/tokens.js';

const app = createApp();
let server;
let baseUrl;

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api/v1`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function api(path, { method = 'GET', headers = {}, body = null } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, headers: res.headers, json };
}

test('Phase 5 Security: institutional_admin is blocked from Platform Admin routes (403)', async () => {
  const instAdminToken = signAccessToken({ sub: 3001, email: 'instadmin@kitabghar.local', role: 'institutional_admin' });
  const res = await api('/admin/overview', {
    headers: { Authorization: `Bearer ${instAdminToken}` },
  });
  assert.equal(res.status, 403);
  assert.equal(res.json.success, false);
});

test('Phase 5 Validation: Admin mutation endpoints reject malformed payloads with 400', async () => {
  const adminToken = signAccessToken({ sub: 1, email: 'admin@kitabghar.local', role: 'admin' });

  const invalidRole = await api('/admin/roles', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { name: 'A' }, // too short (<2 chars)
  });
  assert.equal(invalidRole.status, 400);
  assert.equal(invalidRole.json.error.message, 'Validation failed');

  const invalidCategory = await api('/admin/categories', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { name: '' },
  });
  assert.equal(invalidCategory.status, 400);

  const invalidAnnouncement = await api('/admin/announcements', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: { title: 'Hi', message: 'No' },
  });
  assert.equal(invalidAnnouncement.status, 400);
});

test('Phase 5 Validation: Support ticket creation rejects invalid fields with 400', async () => {
  const customerToken = signAccessToken({ sub: 201, email: 'reader@kitabghar.local', role: 'customer' });

  const badTicket = await api('/support/tickets', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: { subject: 'Hi', description: 'Short', category: 'invalid_cat' },
  });
  assert.equal(badTicket.status, 400);
  assert.equal(badTicket.json.error.message, 'Validation failed');
});

test('Phase 5 Security: Helmet & CORS headers and cover path traversal rejection', async () => {
  const health = await api('/health');
  assert.ok([200, 503].includes(health.status));
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(health.headers.get('x-powered-by'), null);

  const missingCover = await api('/books/1/cover');
  assert.equal(missingCover.status, 400);

  const traversalCover = await api('/books/1/cover?file=../../.env');
  assert.equal(traversalCover.status, 404);
});

test('Phase 5 Security: Non-numeric minPrice/maxPrice query filter rejected cleanly', async () => {
  const res = await api('/books?minPrice=10%20OR%201=1');
  assert.equal(res.status, 400);
  assert.equal(res.json.error.message, 'Validation failed');
});
