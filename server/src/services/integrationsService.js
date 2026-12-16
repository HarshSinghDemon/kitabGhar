import { getEmailAdapterStatus } from './emailAdapter.js';
import { getExternalLibraryStatus } from './externalLibraryAdapter.js';
import { getMobiAdapterStatus } from './mobiAdapter.js';
import { getPartnerBookstoreStatus } from './partnerBookstoreAdapter.js';
import { getPaymentAdapterStatus } from './paymentAdapter.js';
import { getRecommendationAdapterStatus } from './recommendationService.js';
import { getCdnAdapterStatus, getStorageAdapterStatus } from './storageAdapter.js';
import { getTranslationAdapterStatus } from './translationAdapter.js';

export function getExternalIntegrationsRegistry() {
  const payment = getPaymentAdapterStatus();
  const email = getEmailAdapterStatus();
  const storage = getStorageAdapterStatus();
  const cdn = getCdnAdapterStatus();
  const mobi = getMobiAdapterStatus();
  const ai = getRecommendationAdapterStatus();
  const translation = getTranslationAdapterStatus();
  const partner = getPartnerBookstoreStatus();
  const externalLibrary = getExternalLibraryStatus();

  return [
    {
      key: 'payment_gateway',
      name: 'Payment Gateway (MockDev / Razorpay)',
      category: 'Payments',
      configured: payment.configured,
      fallbackActive: payment.fallbackActive,
      optional: true,
      credentialsRequiredForDev: false,
      mode: payment.configured ? 'Razorpay Live Adapter' : 'MockDevPaymentAdapter (Default Dev)',
      description: 'Processes development checkouts via MockDevPaymentAdapter without merchant keys; supports Razorpay with production credentials.',
      requiredEnv: ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'RAZORPAY_WEBHOOK_SECRET'],
    },
    {
      key: 'email_smtp',
      name: 'Email Notifications (Local Outbox / SMTP)',
      category: 'Email',
      configured: email.configured,
      fallbackActive: true,
      optional: true,
      credentialsRequiredForDev: false,
      mode: email.configured ? `SMTP (${email.host})` : 'Local Dev Email Outbox Fallback',
      description: 'Captures verification and reset messages in the local outbox during development; dispatches via SMTP when configured.',
      requiredEnv: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'],
    },
    {
      key: 'file_storage',
      name: 'File Storage (Local Disk / S3-Compatible)',
      category: 'File Storage',
      configured: storage.configured,
      fallbackActive: storage.fallbackActive,
      optional: true,
      credentialsRequiredForDev: false,
      mode: storage.configured ? `S3-Compatible (${storage.bucket})` : 'Local Protected Storage (uploads/)',
      description: 'Stores uploaded eBooks, covers, and attachments in private local storage during development; supports S3-compatible buckets in production.',
      requiredEnv: ['CLOUD_STORAGE_BUCKET', 'CLOUD_STORAGE_REGION', 'CLOUD_STORAGE_ENDPOINT', 'CLOUD_STORAGE_ACCESS_KEY', 'CLOUD_STORAGE_SECRET_KEY'],
    },
    {
      key: 'cdn_delivery',
      name: 'CDN Asset Delivery',
      category: 'CDN',
      configured: cdn.configured,
      fallbackActive: cdn.fallbackActive,
      optional: true,
      credentialsRequiredForDev: false,
      mode: cdn.configured ? `CDN (${cdn.cdnBaseUrl})` : 'Direct Backend Storage Streaming',
      description: 'Serves cover images and authorized assets directly from the Express backend when CDN_BASE_URL is unset.',
      requiredEnv: ['CDN_BASE_URL'],
    },
    {
      key: 'mobi_converter',
      name: 'MOBI Support & Browser Conversion',
      category: 'MOBI Reader',
      configured: mobi.configured,
      fallbackActive: true,
      optional: true,
      credentialsRequiredForDev: false,
      mode: mobi.configured ? 'Calibre ebook-convert Active' : 'Authorized MOBI Upload & Download Active',
      description: 'Supports MOBI uploads and authorized downloads out-of-the-box; requires MOBI_CONVERTER_BIN only when server-side conversion to EPUB is enabled.',
      requiredEnv: ['MOBI_CONVERTER_BIN'],
    },
    {
      key: 'ai_recommendations',
      name: 'Recommendations Engine (Rules + Optional AI)',
      category: 'AI Recommendations',
      configured: ai.externalAiConfigured,
      fallbackActive: true,
      optional: true,
      credentialsRequiredForDev: false,
      mode: ai.externalAiConfigured ? 'External AI + Local Rules/Collaborative Engine' : 'Built-in Rules & Collaborative Filtering Engine',
      description: 'Generates recommendations from MySQL reading history, genres, ratings, and bookmarks; external AI API remains optional.',
      requiredEnv: ['AI_RECOMMENDATION_ENDPOINT', 'AI_RECOMMENDATION_API_KEY'],
    },
    {
      key: 'language_translation',
      name: 'Language Translation Adapter',
      category: 'Language Translation',
      configured: translation.configured,
      fallbackActive: translation.fallbackActive,
      optional: true,
      credentialsRequiredForDev: false,
      mode: translation.configured ? 'External Translation API Connected' : 'Optional (Original Language Active)',
      description: 'Optional external translation service; the storefront and reader run normally in edition language without translation keys.',
      requiredEnv: ['TRANSLATION_API_ENDPOINT', 'TRANSLATION_API_KEY'],
    },
    {
      key: 'partner_bookstores',
      name: 'Partner Bookstores & Print Links',
      category: 'Partner Bookstores',
      configured: partner.configured,
      fallbackActive: partner.fallbackActive,
      optional: true,
      credentialsRequiredForDev: false,
      mode: partner.configured ? 'Partner API + Catalog Lookup Links' : 'Credential-Free External Bookstore Links Active',
      description: 'Generates Open Library, WorldCat, and Google Books print lookup links without API keys; supports optional partner API feeds.',
      requiredEnv: ['PARTNER_BOOKSTORE_API_URL', 'PARTNER_BOOKSTORE_API_KEY'],
    },
    {
      key: 'public_university_libraries',
      name: 'External Libraries (OPDS Federation)',
      category: 'External Libraries',
      configured: externalLibrary.configured,
      fallbackActive: externalLibrary.fallbackActive,
      optional: true,
      credentialsRequiredForDev: false,
      mode: externalLibrary.configured ? 'External OPDS + Independent Internal Library' : 'Independent Institutional Library Active (External OPDS Optional)',
      description: 'Institutional Library Management, branches, inventory, and borrowing run independently without external OPDS credentials.',
      requiredEnv: ['EXTERNAL_LIBRARY_OPDS_URL', 'EXTERNAL_LIBRARY_API_KEY'],
    },
    {
      key: 'social_sharing',
      name: 'Social Media & Expiring Share Links',
      category: 'Collaboration',
      configured: true,
      fallbackActive: true,
      optional: false,
      credentialsRequiredForDev: false,
      mode: 'Web Share API + Tokenized Expiring Links',
      description: 'Built-in browser Web Share API and expiring access-controlled book sharing links.',
      requiredEnv: [],
    },
  ];
}
