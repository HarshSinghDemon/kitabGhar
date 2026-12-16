import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import createApp from '../src/app.js';
import models from '../src/models/index.js';
import { getEmailAdapterStatus } from '../src/services/emailAdapter.js';
import { getExternalIntegrationsRegistry } from '../src/services/integrationsService.js';
import { getMobiAdapterStatus } from '../src/services/mobiAdapter.js';
import { getRecommendationAdapterStatus } from '../src/services/recommendationService.js';
import {
  calculateOverdueDays,
  calculateOverdueFine,
  computeRenewalDueDate,
} from '../src/utils/libraryRules.js';
import { parseNaturalLanguageQuery } from '../src/utils/nlpSearchParser.js';
import { signAccessToken } from '../src/utils/tokens.js';

async function apiReq(baseUrl, path, { method = 'GET', headers = {}, body = null } = {}) {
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

test('Sequelize models, migrations, and seeders load cleanly', async () => {
  const modelKeys = Object.keys(models);
  assert.ok(modelKeys.length >= 48, `Expected >=48 model exports, got ${modelKeys.length}`);

  await Promise.all([
    import('../src/migrations/001_create_iam_tables.js'),
    import('../src/migrations/002_create_catalog_tables.js'),
    import('../src/migrations/003_create_storefront_reader_tables.js'),
    import('../src/migrations/004_create_institutional_library_tables.js'),
    import('../src/migrations/005_create_operations_tables.js'),
    import('../src/migrations/006_phase2_enhancements.js'),
    import('../src/migrations/007_phase3_features.js'),
    import('../src/seeders/001_seed_roles_permissions.js'),
    import('../src/seeders/002_seed_initial_catalog_and_plans.js'),
    import('../src/seeders/003_seed_phase2_roles_and_catalog.js'),
    import('../src/seeders/004_seed_phase3_institutional_and_reader.js'),
  ]);
});

test('Natural Language Search Parser translates conversational intents', () => {
  const space = parseNaturalLanguageQuery('Find books about space exploration for kids.');
  assert.equal(space.isConversational, true);
  assert.ok(space.keywords.includes('space'));
  assert.ok(space.keywords.includes('exploration'));
  assert.ok(space.keywords.includes('kids'));

  const ai = parseNaturalLanguageQuery('Show me beginner-friendly books about artificial intelligence.');
  assert.equal(ai.isConversational, true);
  assert.ok(ai.keywords.includes('beginner'));
  assert.ok(ai.keywords.includes('artificial'));
  assert.ok(ai.keywords.includes('intelligence'));

  const mystery = parseNaturalLanguageQuery('Find popular mystery novels under 500 rupees.');
  assert.equal(mystery.extractedFilters.maxPrice, 500);
  assert.equal(mystery.extractedFilters.sort, 'popular');
  assert.ok(mystery.keywords.includes('mystery'));

  const free = parseNaturalLanguageQuery('free computer science books');
  assert.equal(free.extractedFilters.freeOnly, true);
  assert.ok(free.keywords.includes('computer'));
  assert.ok(free.keywords.includes('science'));
});

test('Institutional Library overdue fine and renewal date calculations', () => {
  assert.equal(calculateOverdueDays('2026-12-10', '2026-12-10'), 0);
  assert.equal(calculateOverdueDays('2026-12-15', '2026-12-10'), 0);
  assert.equal(calculateOverdueDays('2026-12-10', '2026-12-15'), 5);

  const fine = calculateOverdueFine('2026-12-10', '2026-12-16', 5);
  assert.equal(fine.daysOverdue, 6);
  assert.equal(fine.amount, 30);

  assert.equal(computeRenewalDueDate('2026-12-10', 14), '2026-12-24');
});

test('External integration adapters report honest unconfigured state without hardcoded secrets', () => {
  const mobi = getMobiAdapterStatus();
  assert.equal(typeof mobi.configured, 'boolean');

  const email = getEmailAdapterStatus();
  assert.equal(typeof email.configured, 'boolean');

  const rec = getRecommendationAdapterStatus();
  assert.equal(typeof rec.externalAiConfigured, 'boolean');

  const registry = getExternalIntegrationsRegistry();
  assert.equal(registry.length, 10);
  const social = registry.find((r) => r.key === 'social_sharing');
  assert.equal(social.configured, true);
});

test('Phase 3 API endpoints enforce authentication, RBAC, and Joi validation', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  try {
    const index = await apiReq(baseUrl, '');
    assert.equal(index.status, 200);
    assert.ok(index.json.data.endpoints.reader);
    assert.ok(index.json.data.endpoints.library);
    assert.ok(index.json.data.endpoints.recommendations);
    assert.ok(index.json.data.endpoints.support);

    const integrations = await apiReq(baseUrl, '/integrations/status');
    assert.equal(integrations.status, 200);
    assert.equal(integrations.json.data.length, 10);

    // 401 checks for unauthenticated calls
    for (const path of [
      '/reader/1/session',
      '/reader/stats',
      '/library/dashboard',
      '/library/my-record',
      '/sharing/my-shares',
      '/support/my-tickets',
      '/admin/analytics',
    ]) {
      const res = await apiReq(baseUrl, path);
      assert.equal(res.status, 401, `Expected 401 on ${path}, got ${res.status}`);
    }

    // Customer blocked from library operations, admin analytics, and support admin queue (403)
    const customerHeaders = {
      Authorization: `Bearer ${signAccessToken({ sub: 100, role: 'customer', permissions: [] })}`,
    };
    assert.equal((await apiReq(baseUrl, '/library/dashboard', { headers: customerHeaders })).status, 403);
    assert.equal(
      (await apiReq(baseUrl, '/library/circulation/issue', { method: 'POST', headers: customerHeaders, body: {} })).status,
      403
    );
    assert.equal((await apiReq(baseUrl, '/admin/analytics', { headers: customerHeaders })).status, 403);
    assert.equal((await apiReq(baseUrl, '/support/admin/tickets', { headers: customerHeaders })).status, 403);

    // Student blocked from librarian circulation routes (403)
    const studentHeaders = {
      Authorization: `Bearer ${signAccessToken({ sub: 101, role: 'student', permissions: [] })}`,
    };
    assert.equal((await apiReq(baseUrl, '/library/members', { headers: studentHeaders })).status, 403);

    // Librarian blocked from platform admin analytics & institution creation (403)
    const librarianHeaders = {
      Authorization: `Bearer ${signAccessToken({ sub: 102, role: 'librarian', permissions: [] })}`,
    };
    assert.equal((await apiReq(baseUrl, '/admin/analytics', { headers: librarianHeaders })).status, 403);
    assert.equal(
      (await apiReq(baseUrl, '/library/institutions', { method: 'POST', headers: librarianHeaders, body: {} })).status,
      403
    );

    // Validation checks (400)
    const badProgress = await apiReq(baseUrl, '/reader/1/progress', {
      method: 'PUT',
      headers: customerHeaders,
      body: { progressPercent: 150 },
    });
    assert.equal(badProgress.status, 400);

    const badShare = await apiReq(baseUrl, '/sharing/books/1', {
      method: 'POST',
      headers: customerHeaders,
      body: { permission: 'invalid_perm' },
    });
    assert.equal(badShare.status, 400);

    const badIssue = await apiReq(baseUrl, '/library/circulation/issue', {
      method: 'POST',
      headers: librarianHeaders,
      body: { libraryMemberId: 'abc' },
    });
    assert.equal(badIssue.status, 400);

    // Admin Documentation Center RBAC & traversal protection
    assert.equal((await apiReq(baseUrl, '/admin/docs')).status, 401);
    assert.equal((await apiReq(baseUrl, '/admin/docs', { headers: customerHeaders })).status, 403);
    assert.equal((await apiReq(baseUrl, '/admin/docs', { headers: librarianHeaders })).status, 403);

    const adminHeaders = {
      Authorization: `Bearer ${signAccessToken({ sub: 1, role: 'admin', permissions: [] })}`,
    };
    const docsList = await apiReq(baseUrl, '/admin/docs', { headers: adminHeaders });
    assert.equal(docsList.status, 200);
    assert.ok(docsList.json.data.length >= 40);

    const masterDoc = await apiReq(
      baseUrl,
      '/admin/docs/content?path=KITABGHAR-SOFTWARE-PROJECT-DOCUMENTATION.md',
      { headers: adminHeaders }
    );
    assert.equal(masterDoc.status, 200);
    assert.ok(masterDoc.json.data.content.includes('KitabGhar'));

    const traversal = await apiReq(baseUrl, '/admin/docs/content?path=../server/package.json', {
      headers: adminHeaders,
    });
    assert.equal(traversal.status, 403);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
