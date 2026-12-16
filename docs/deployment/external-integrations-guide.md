# KitabGhar — External Integrations & Development Fallbacks Guide

**Version:** 1.0  
**Last Updated:** 2026-12-16  
**Rule:** Optional vendor credentials are **never required** for local development, startup, testing, or core storefront/library workflows.

---

## Integration Matrix (All 9 Areas)

| # | Area | Local Development Fallback (Zero Credentials) | Optional Production Environment Variables | Requires External Account in Production? |
|---|---|---|---|---|
| 1 | **Payments** | `MockDevPaymentAdapter` (`mock_dev`) processes intents, verification, simulated failures, orders & subscriptions (`paymentAdapter.js`) | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | **Yes** (Razorpay merchant account for live payments) |
| 2 | **Email** | `local_dev_outbox` captures verification/reset emails cleanly in memory (`GET /api/v1/integrations/dev-email-outbox`, shown in Admin Console) (`emailAdapter.js`) | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | **Yes** (SMTP provider such as SendGrid, SES, Postmark, or mail relay) |
| 3 | **File Storage** | Private local filesystem directory `server/uploads` (`UPLOAD_DIR`) (`storageAdapter.js`) | `CLOUD_STORAGE_BUCKET`, `CLOUD_STORAGE_REGION`, `CLOUD_STORAGE_ENDPOINT`, `CLOUD_STORAGE_ACCESS_KEY`, `CLOUD_STORAGE_SECRET_KEY` | **Yes** (S3-compatible object storage if offloading local disk) |
| 4 | **CDN** | Direct backend authorized streaming (`resolveAssetDeliveryUrl` returns Express API URLs) (`storageAdapter.js`) | `CDN_BASE_URL` | **Optional** (CDN origin domain / distribution) |
| 5 | **MOBI Reader** | Secure MOBI upload & authorized `.mobi` downloads work without extra binaries (`mobiAdapter.js`) | `MOBI_CONVERTER_BIN` (Calibre `ebook-convert`) | **Optional** (Only needed for server-side MOBI → EPUB browser conversion) |
| 6 | **AI Recommendations** | Built-in MySQL rules + collaborative filtering engine using reading history, genres, ratings, bookmarks, and tags (`recommendationService.js`) | `AI_RECOMMENDATION_ENDPOINT`, `AI_RECOMMENDATION_API_KEY` | **Optional** (External ML/AI reranker API) |
| 7 | **Language Translation** | Graceful pass-through returning original edition text without UI or API errors (`translationAdapter.js`) | `TRANSLATION_API_ENDPOINT`, `TRANSLATION_API_KEY` | **Optional** (Third-party translation API account) |
| 8 | **Partner Bookstores** | Credential-free print/catalog lookup links (`Open Library`, `WorldCat`, `Google Books`) rendered on Book Details (`partnerBookstoreAdapter.js`) | `PARTNER_BOOKSTORE_API_URL`, `PARTNER_BOOKSTORE_API_KEY` | **Optional** (Only for live commercial partner catalog feeds) |
| 9 | **External Libraries** | Internal Institutional Library Management (institutions, branches, students, faculty, circulation, fines, bills) operates 100% independently (`externalLibraryAdapter.js`) | `EXTERNAL_LIBRARY_OPDS_URL`, `EXTERNAL_LIBRARY_API_KEY` | **Optional** (Only for federated OPDS/university catalog queries) |

---

## Verifying Status in the Admin Console

Platform administrators can view live mode, fallback status, required production keys, and the **Local Development Email Outbox** inside **Admin Dashboard → Integrations** (`/admin?tab=integrations`) or via `GET /api/v1/integrations/status`.
