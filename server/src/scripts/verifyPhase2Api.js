import assert from 'node:assert/strict';
import http from 'node:http';
import createApp from '../app.js';
import models from '../models/index.js';
import { signAccessToken } from '../utils/tokens.js';

async function request(baseUrl, path, { method = 'GET', headers = {}, body = null } = {}) {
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

async function run() {
  // 1. Verify Sequelize models & associations loaded
  const modelNames = Object.keys(models);
  assert.ok(modelNames.length >= 42, `Expected >=42 models, got ${modelNames.length}`);
  console.log(`PASS: Loaded ${modelNames.length} Sequelize models & associations.`);

  // 2. Verify all 6 migrations & 3 seeders import cleanly as ES modules
  await Promise.all([
    import('../migrations/001_create_iam_tables.js'),
    import('../migrations/002_create_catalog_tables.js'),
    import('../migrations/003_create_storefront_reader_tables.js'),
    import('../migrations/004_create_institutional_library_tables.js'),
    import('../migrations/005_create_operations_tables.js'),
    import('../migrations/006_phase2_enhancements.js'),
    import('../seeders/001_seed_roles_permissions.js'),
    import('../seeders/002_seed_initial_catalog_and_plans.js'),
    import('../seeders/003_seed_phase2_roles_and_catalog.js'),
  ]);
  console.log('PASS: All 6 migrations and 3 seeders imported cleanly.');

  // 3. Spin up Express app on ephemeral port
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  try {
    // API index
    const root = await request(baseUrl, '');
    assert.equal(root.status, 200);
    assert.equal(root.json.success, true);
    assert.ok(root.json.data.endpoints.admin);
    console.log('PASS: GET /api/v1 returned Phase 2 endpoint index.');

    // Unauthenticated access blocked (401)
    for (const protectedRoute of ['/users/dashboard', '/admin/overview', '/cart', '/orders', '/wishlist']) {
      const res = await request(baseUrl, protectedRoute);
      assert.equal(res.status, 401, `Expected 401 for unauthenticated ${protectedRoute}, got ${res.status}`);
    }
    console.log('PASS: Unauthenticated requests rejected with 401.');

    // Role-based authorization: customer blocked from admin & author routes (403)
    const customerToken = signAccessToken({ sub: 999, role: 'customer', permissions: ['ebook.browse'] });
    const customerAuth = { Authorization: `Bearer ${customerToken}` };

    const adminBlocked = await request(baseUrl, '/admin/overview', { headers: customerAuth });
    assert.equal(adminBlocked.status, 403);
    assert.equal(adminBlocked.json.error.message, 'Access Denied');

    const authorBlocked = await request(baseUrl, '/books', {
      method: 'POST',
      headers: customerAuth,
      body: { title: 'Unauthorized Book', categoryId: 1 },
    });
    assert.equal(authorBlocked.status, 403);

    const uploadBlocked = await request(baseUrl, '/uploads/bulk-csv', {
      method: 'POST',
      headers: customerAuth,
    });
    assert.equal(uploadBlocked.status, 403);
    console.log('PASS: Customer role blocked from admin, book creation, and upload endpoints (403 Access Denied).');

    // Joi input validation checks (400)
    const badRegister = await request(baseUrl, '/auth/register', {
      method: 'POST',
      body: { email: 'not-an-email' },
    });
    assert.equal(badRegister.status, 400);
    assert.equal(badRegister.json.error.message, 'Validation failed');

    const badLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: { usernameOrEmail: '', password: '' },
    });
    assert.equal(badLogin.status, 400);

    const badContact = await request(baseUrl, '/public/contact', {
      method: 'POST',
      body: { name: 'A', email: 'bad', subject: 'x', message: 'short' },
    });
    assert.equal(badContact.status, 400);
    console.log('PASS: Joi request validation rejected malformed payloads with 400.');

    // 404 handler check
    const notFound = await request(baseUrl, '/does-not-exist');
    assert.equal(notFound.status, 404);
    console.log('PASS: 404 Not Found handler works cleanly.');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

run()
  .then(() => {
    console.log('ALL API CONTRACT & RBAC CHECKS PASSED.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('VERIFICATION FAILED:', err);
    process.exit(1);
  });
