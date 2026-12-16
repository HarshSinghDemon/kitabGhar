/**
 * Separates catalog metadata from readable/downloadable file access.
 * Never grants download or reader access solely because metadata or a cover URL exists.
 */

export function evaluateExternalRights(normalizedBook) {
  if (!normalizedBook) {
    return {
      accessStatus: 'unavailable',
      rightsStatus: 'unknown',
      allowFullDownload: false,
      allowPreviewRedirect: false,
    };
  }

  if (normalizedBook.provider === 'gutendex') {
    const isCopyrighted = normalizedBook.rawAccessInfo?.copyright === true;
    return {
      accessStatus: isCopyrighted ? 'catalog_only' : 'free_authorized',
      rightsStatus: isCopyrighted
        ? 'copyrighted_restricted'
        : 'us_public_domain_verify_region',
      licenseInfo: isCopyrighted
        ? 'Copyrighted in US — metadata reference only'
        : 'Project Gutenberg (US public domain; regional distribution outside US such as India requires verification)',
      allowFullDownload: !isCopyrighted && normalizedBook.downloadableFormats?.includes('epub'),
      allowPreviewRedirect: Boolean(normalizedBook.previewUrl),
    };
  }

  if (normalizedBook.provider === 'google_books') {
    const hasPreview = normalizedBook.accessStatus === 'preview_available';
    return {
      accessStatus: hasPreview ? 'preview_available' : 'catalog_only',
      rightsStatus: normalizedBook.rightsStatus || 'provider_preview_only',
      licenseInfo: normalizedBook.licenseInfo || 'Google Books metadata & preview policy',
      allowFullDownload: false,
      allowPreviewRedirect: hasPreview && Boolean(normalizedBook.previewUrl),
    };
  }

  if (normalizedBook.provider === 'open_library') {
    const hasPreview = normalizedBook.accessStatus === 'preview_available';
    return {
      accessStatus: hasPreview ? 'preview_available' : 'catalog_only',
      rightsStatus: normalizedBook.rightsStatus || 'metadata_only',
      licenseInfo: normalizedBook.licenseInfo || 'Open Library catalog record',
      allowFullDownload: false,
      allowPreviewRedirect: Boolean(normalizedBook.sourceUrl),
    };
  }

  return {
    accessStatus: normalizedBook.accessStatus || 'approved',
    rightsStatus: normalizedBook.rightsStatus || 'authorized',
    licenseInfo: normalizedBook.licenseInfo || 'Publisher / Author authorized edition',
    allowFullDownload: false,
    allowPreviewRedirect: Boolean(normalizedBook.previewUrl),
  };
}

export function canUserReadOrDownloadBook({ book, hasLibraryEntitlement, hasActiveSubscription, isAdmin }) {
  if (!book || book.status !== 'published') {
    return { allowed: false, reason: 'Book is not published' };
  }

  if (book.accessStatus === 'catalog_only' || book.accessStatus === 'unavailable') {
    return {
      allowed: false,
      reason: 'This catalog record provides metadata and provider preview links only; no full-text eBook file is licensed on KitabGhar.',
    };
  }

  if (book.accessStatus === 'pending_verification') {
    return {
      allowed: false,
      reason: 'This upload is awaiting copyright/distribution verification.',
    };
  }

  const hasFiles = Array.isArray(book.files) && book.files.some((f) => !f.isSample);
  if (!hasFiles) {
    return {
      allowed: false,
      reason: 'No readable full-text eBook file is stored for this edition.',
    };
  }

  if (isAdmin || Number(book.price) === 0 || book.accessStatus === 'free_authorized') {
    return { allowed: true, reason: null };
  }

  if (hasLibraryEntitlement || hasActiveSubscription) {
    return { allowed: true, reason: null };
  }

  return {
    allowed: false,
    reason: 'Purchase or active subscription required to access this edition.',
  };
}
