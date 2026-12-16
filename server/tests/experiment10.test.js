import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import createApp from '../src/app.js';
import { testDatabaseConnection } from '../src/database/sequelize.js';
import { getPaymentAdapter } from '../src/services/paymentAdapter.js';
import { calculateCartSummary } from '../src/services/wishlistCartService.js';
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
  return { status: res.status, json };
}

// --- EXPERIMENT 10: UNIT & API VALIDATION TESTS ---

test('Exp 10 Test 1 (DB): Validate Correct Login Credentials', { skip: !dbAvailable && 'MySQL server unavailable on 127.0.0.1:3306' }, async () => {
  const res = await api('/auth/login', {
    method: 'POST',
    body: { usernameOrEmail: 'user1', password: 'KitabGhar@2026' },
  });
  assert.equal(res.status, 200);
  assert.equal(res.json.success, true);
  assert.ok(res.json.data.accessToken);
});

test('Exp 10 Test 2 (DB): Handle Invalid Password', { skip: !dbAvailable && 'MySQL server unavailable on 127.0.0.1:3306' }, async () => {
  const res = await api('/auth/login', {
    method: 'POST',
    body: { usernameOrEmail: 'user1', password: 'wrongpass' },
  });
  assert.equal(res.status, 401);
  assert.equal(res.json.error.message, 'Invalid credentials');
});

test('Exp 10 Test 3: Ensure Required Field Validation on Empty Login Fields', async () => {
  const res = await api('/auth/login', {
    method: 'POST',
    body: { usernameOrEmail: '', password: '' },
  });
  assert.equal(res.status, 400);
  assert.equal(res.json.success, false);
  assert.equal(res.json.error.message, 'Validation failed');
});

test('Exp 10 Test 4 (DB): Search for Existing Book (Harry Potter)', { skip: !dbAvailable && 'MySQL server unavailable on 127.0.0.1:3306' }, async () => {
  const res = await api('/books/search?q=Harry%20Potter');
  assert.equal(res.status, 200);
  assert.ok(res.json.data.books.length > 0);
  assert.ok(res.json.data.books.some((b) => b.title.includes('Harry Potter')));
});

test('Exp 10 Test 5 (DB): Handle No Results Scenario (RandomBook)', { skip: !dbAvailable && 'MySQL server unavailable on 127.0.0.1:3306' }, async () => {
  const res = await api('/books/search?q=RandomBook');
  assert.equal(res.status, 200);
  assert.equal(res.json.data.books.length, 0);
  assert.equal(res.json.data.emptyMessage, 'No Results Found');
});

// --- EXPERIMENT 10: INTEGRATION & RBAC TESTS ---

test('Exp 10 Test 6 (DB): Admin Role Access to Admin Panel', { skip: !dbAvailable && 'MySQL server unavailable on 127.0.0.1:3306' }, async () => {
  const adminToken = signAccessToken({ sub: 1, role: 'admin', permissions: [] });
  const res = await api('/admin/overview', { headers: { Authorization: `Bearer ${adminToken}` } });
  assert.equal(res.status, 200);
  assert.equal(res.json.success, true);
});

test('Exp 10 Test 7: Restrict Regular User from Admin Panel (403 Access Denied)', async () => {
  const userToken = signAccessToken({ sub: 2, role: 'customer', permissions: [] });
  const res = await api('/admin/overview', { headers: { Authorization: `Bearer ${userToken}` } });
  assert.equal(res.status, 403);
  assert.equal(res.json.error.message, 'Access Denied');
});

test('Exp 10 Test 8 (DB): Search Retrieves Correct Data from Database (Fantasy)', { skip: !dbAvailable && 'MySQL server unavailable on 127.0.0.1:3306' }, async () => {
  const res = await api('/books/search?q=Fantasy');
  assert.equal(res.status, 200);
  assert.ok(res.json.data.books.length > 0);
});

test('Exp 10 Test 9 (DB): Search No Match Found in Database (Nonexistent)', { skip: !dbAvailable && 'MySQL server unavailable on 127.0.0.1:3306' }, async () => {
  const res = await api('/books/search?q=Nonexistent');
  assert.equal(res.status, 200);
  assert.equal(res.json.data.books.length, 0);
  assert.equal(res.json.data.emptyMessage, 'No Results Found');
});

test('Exp 10 Test 10 (DB): Uploaded Published Book Appears in Catalog (Test Book)', { skip: !dbAvailable && 'MySQL server unavailable on 127.0.0.1:3306' }, async () => {
  const adminToken = signAccessToken({ sub: 1, role: 'admin', permissions: [] });
  const created = await api('/books', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: {
      title: 'Test Book',
      categoryId: 1,
      authorId: 1,
      price: 199,
      status: 'published',
    },
  });
  assert.equal(created.status, 201);
  try {
    const searched = await api('/books/search?q=Test%20Book');
    assert.equal(searched.status, 200);
    assert.ok(searched.json.data.books.some((b) => b.title === 'Test Book'));
  } finally {
    await api(`/books/${created.json.data.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
  }
});

// --- ADDITIONAL SUITE TESTS (COMMERCE, PAYMENT ADAPTER, ADMIN DOCS RBAC) ---

test('Additional: Cart summary & coupon discount calculation', () => {
  const summary = calculateCartSummary(
    [
      { quantity: 1, ebook: { price: 500, discountPrice: null } },
      { quantity: 2, ebook: { price: 300, discountPrice: 250 } },
    ],
    'KITAB10'
  );
  assert.equal(summary.subtotalAmount, 1000);
  assert.equal(summary.discountAmount, 100);
  assert.equal(summary.totalAmount, 900);
});

test('Additional: MockDevPaymentAdapter verifies valid & simulated failure payments', async () => {
  const adapter = getPaymentAdapter('mock_dev');
  const intent = await adapter.createIntent({ amount: 499, currency: 'INR', referenceId: 'ORD-1' });
  assert.ok(intent.intentReference.startsWith('DEV-INTENT-'));

  const ok = await adapter.verifyPayment({ payment: { providerReference: intent.intentReference }, simulateFailure: false });
  assert.equal(ok.verified, true);
  assert.equal(ok.status, 'completed');

  const fail = await adapter.verifyPayment({ payment: { providerReference: intent.intentReference }, simulateFailure: true });
  assert.equal(fail.verified, false);
  assert.equal(fail.status, 'failed');
});
