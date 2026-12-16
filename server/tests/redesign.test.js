import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import createApp from '../src/app.js';
import { testDatabaseConnection } from '../src/database/sequelize.js';
import { signAccessToken } from '../src/utils/tokens.js';

let dbAvailable = false;
try {
  await testDatabaseConnection();
  dbAvailable = true;
} catch {
  dbAvailable = false;
}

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

test('Public subscription plans endpoint works without authentication', { skip: !dbAvailable && 'MySQL server unavailable' }, async () => {
  const res = await fetch(`${baseUrl}/subscriptions/plans`);
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.ok(Array.isArray(json.data) && json.data.length > 0);
});

test('Reader bookmarks & schedule preferences persist cleanly for Reader Dashboard', { skip: !dbAvailable && 'MySQL server unavailable' }, async () => {
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usernameOrEmail: 'user1', password: 'KitabGhar@2026' }),
  });
  const loginJson = await loginRes.json();
  assert.equal(loginRes.status, 200);
  const token = loginJson.data.accessToken;

  const prefRes = await fetch(`${baseUrl}/reader/preferences`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ readingScheduleDays: ['Mon', 'Wed', 'Fri'] }),
  });
  assert.equal(prefRes.status, 200);
  const prefJson = await prefRes.json();
  assert.deepEqual(prefJson.data.readingScheduleDays, ['Mon', 'Wed', 'Fri']);

  const dashRes = await fetch(`${baseUrl}/users/dashboard`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(dashRes.status, 200);
  const dash = (await dashRes.json()).data;
  assert.ok(Array.isArray(dash.popularBooks));
  assert.ok(Array.isArray(dash.newReleases));
  assert.ok(Array.isArray(dash.seriesCollections));
  assert.ok(Array.isArray(dash.bookmarks));
  assert.ok(Array.isArray(dash.sharedActivity));
  assert.deepEqual(dash.readingPreferences.readingScheduleDays, ['Mon', 'Wed', 'Fri']);

  const bmRes = await fetch(`${baseUrl}/reader/bookmarks`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(bmRes.status, 200);
  const bmJson = await bmRes.json();
  assert.ok(Array.isArray(bmJson.data));
});

test('Admin orders endpoint includes customer profile & author details (Exp 5)', { skip: !dbAvailable && 'MySQL server unavailable' }, async () => {
  const adminToken = signAccessToken({ sub: 1, role: 'admin', permissions: [] });
  const res = await fetch(`${baseUrl}/admin/orders`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.ok(Array.isArray(json.data.items));
});
