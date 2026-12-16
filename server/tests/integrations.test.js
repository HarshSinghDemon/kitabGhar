import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import createApp from '../src/app.js';
import { getEmailAdapterStatus, sendEmailNotification } from '../src/services/emailAdapter.js';
import { getExternalLibraryStatus, queryExternalLibraryCatalog } from '../src/services/externalLibraryAdapter.js';
import { getExternalIntegrationsRegistry } from '../src/services/integrationsService.js';
import { getPartnerBookstoreLinks, getPartnerBookstoreStatus } from '../src/services/partnerBookstoreAdapter.js';
import { getPaymentAdapter, getPaymentAdapterStatus } from '../src/services/paymentAdapter.js';
import { getCdnAdapterStatus, getStorageAdapterStatus, resolveAssetDeliveryUrl } from '../src/services/storageAdapter.js';
import { getTranslationAdapterStatus, translateTextWithFallback } from '../src/services/translationAdapter.js';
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

test('Integrations run cleanly with optional vendor credentials completely unset', async () => {
  const registry = getExternalIntegrationsRegistry();
  assert.equal(registry.length, 10);
  for (const item of registry) {
    assert.equal(item.credentialsRequiredForDev, false);
    assert.equal(item.fallbackActive, true);
  }

  // 1. Payments: MockDevPaymentAdapter active default without Razorpay keys
  const payStatus = getPaymentAdapterStatus();
  assert.equal(payStatus.defaultDevelopmentProvider, 'mock_dev');
  const mockPay = getPaymentAdapter('mock_dev');
  const intent = await mockPay.createIntent({ amount: 299, currency: 'INR', referenceId: 'DEV-1' });
  assert.equal(intent.provider, 'mock_dev');

  // 2. Email: local_dev_outbox captures notifications when SMTP keys are unset
  const emailStatus = getEmailAdapterStatus();
  assert.equal(typeof emailStatus.configured, 'boolean');
  const sent = await sendEmailNotification({
    to: 'devcheck@kitabghar.local',
    subject: 'Local Outbox Check',
    text: 'Verification test message',
  });
  assert.ok(['local_dev_outbox', 'smtp'].includes(sent.mode));

  // 3 & 4. Storage & CDN: local storage + direct backend URL delivery
  const storageStatus = getStorageAdapterStatus();
  const cdnStatus = getCdnAdapterStatus();
  assert.equal(storageStatus.fallbackActive, true);
  assert.equal(cdnStatus.fallbackActive, true);
  if (!cdnStatus.configured) {
    assert.equal(resolveAssetDeliveryUrl('/api/v1/books/1/cover?file=a.svg', 'covers/a.svg'), '/api/v1/books/1/cover?file=a.svg');
  }

  // 7. Language Translation: optional graceful fallback preserves original text
  const transStatus = getTranslationAdapterStatus();
  assert.equal(transStatus.fallbackActive, true);
  const translated = await translateTextWithFallback({ text: 'Hello KitabGhar', targetLanguage: 'hi' });
  assert.equal(translated.text, 'Hello KitabGhar');

  // 8. Partner Bookstores: credential-free external bookstore links generated for books
  const partnerStatus = getPartnerBookstoreStatus();
  assert.equal(partnerStatus.fallbackActive, true);
  const links = getPartnerBookstoreLinks({
    title: 'Clean JavaScript Architecture',
    isbn: '9781950011011',
    author: { penName: 'Dr. Aarav Mehta' },
  });
  assert.ok(links.length >= 3);
  assert.ok(links.some((l) => l.url.includes('openlibrary.org')));

  // 9. External Libraries: internal institutional workflow works independently
  const extLibStatus = getExternalLibraryStatus();
  assert.equal(extLibStatus.fallbackActive, true);
  const extFeed = await queryExternalLibraryCatalog('Algorithms');
  assert.ok(Array.isArray(extFeed.entries));
});

test('Integration HTTP endpoints respond without errors when optional credentials are unset', async () => {
  const statusRes = await fetch(`${baseUrl}/integrations/status`);
  assert.equal(statusRes.status, 200);
  const statusJson = await statusRes.json();
  assert.equal(statusJson.success, true);
  assert.equal(statusJson.data.length, 10);

  const userToken = signAccessToken({ sub: 2, email: 'reader@kitabghar.local', role: 'customer' });
  const transRes = await fetch(`${baseUrl}/integrations/translate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${userToken}`,
    },
    body: JSON.stringify({ text: 'Clean JavaScript Architecture', targetLanguage: 'es' }),
  });
  assert.equal(transRes.status, 200);
  const transJson = await transRes.json();
  assert.equal(transJson.success, true);
  assert.equal(transJson.data.text, 'Clean JavaScript Architecture');

  const libToken = signAccessToken({ sub: 3, email: 'librarian@kitabghar.local', role: 'librarian' });
  const opdsRes = await fetch(`${baseUrl}/integrations/external-library/search?q=JavaScript`, {
    headers: { Authorization: `Bearer ${libToken}` },
  });
  assert.equal(opdsRes.status, 200);
  const opdsJson = await opdsRes.json();
  assert.equal(opdsJson.success, true);
});
