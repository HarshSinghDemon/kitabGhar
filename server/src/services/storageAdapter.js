import fs from 'node:fs';
import path from 'node:path';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

class LocalStorageAdapter {
  constructor(baseDir) {
    this.mode = 'local_disk';
    this.baseDir = baseDir;
  }

  resolvePath(relativeKey) {
    const clean = String(relativeKey || '').replace(/^\/+/, '');
    const full = path.resolve(this.baseDir, clean);
    if (!full.startsWith(`${this.baseDir}${path.sep}`) && full !== this.baseDir) {
      throw ApiError.forbidden('Invalid storage path');
    }
    return full;
  }

  exists(relativeKey) {
    return fs.existsSync(this.resolvePath(relativeKey));
  }
}

class S3CompatibleStorageAdapter {
  constructor() {
    this.mode = 's3_compatible';
    this.bucket = process.env.CLOUD_STORAGE_BUCKET || '';
    this.region = process.env.CLOUD_STORAGE_REGION || 'us-east-1';
    this.endpoint = process.env.CLOUD_STORAGE_ENDPOINT || '';
    this.accessKey = process.env.CLOUD_STORAGE_ACCESS_KEY || '';
    this.secretKey = process.env.CLOUD_STORAGE_SECRET_KEY || '';
  }

  isConfigured() {
    return Boolean(this.bucket && this.accessKey && this.secretKey);
  }

  assertConfigured() {
    if (!this.isConfigured()) {
      throw new ApiError(
        501,
        'S3-compatible cloud storage credentials are not configured. Using local protected storage.'
      );
    }
  }
}

export function getStorageAdapterStatus() {
  const s3 = new S3CompatibleStorageAdapter();
  const s3Configured = s3.isConfigured();
  return {
    configured: s3Configured,
    fallbackActive: true,
    activeMode: s3Configured ? 's3_compatible' : 'local_protected_storage',
    localUploadDir: env.uploads.dir,
    bucket: s3.bucket || null,
    region: s3Configured ? s3.region : null,
  };
}

export function getCdnAdapterStatus() {
  const cdnBaseUrl = (process.env.CDN_BASE_URL || '').trim().replace(/\/+$/, '');
  return {
    configured: Boolean(cdnBaseUrl),
    fallbackActive: true,
    activeMode: cdnBaseUrl ? 'cdn_delivery' : 'direct_backend_delivery',
    cdnBaseUrl: cdnBaseUrl || null,
  };
}

export function resolveAssetDeliveryUrl(backendPath, storageKey = null) {
  const { configured, cdnBaseUrl } = getCdnAdapterStatus();
  if (configured && storageKey) {
    return `${cdnBaseUrl}/${String(storageKey).replace(/^\/+/, '')}`;
  }
  return backendPath;
}

export function getStorageAdapter(mode = 'auto') {
  const s3 = new S3CompatibleStorageAdapter();
  if (mode === 's3') {
    s3.assertConfigured();
    return s3;
  }
  if (mode === 'auto' && s3.isConfigured()) {
    return s3;
  }
  return new LocalStorageAdapter(env.uploads.dir);
}
