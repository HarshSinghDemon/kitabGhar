export function getExternalLibraryStatus() {
  const opdsUrl = (process.env.EXTERNAL_LIBRARY_OPDS_URL || '').trim();
  const configured = Boolean(opdsUrl);

  return {
    configured,
    fallbackActive: true,
    mode: configured ? 'opds_federated_and_internal' : 'internal_institutional_library_independent',
    opdsUrlConfigured: configured,
    message: configured
      ? 'External OPDS/University Library federation enabled alongside internal institutional circulation.'
      : 'Internal Institutional Library Management operates independently without requiring external OPDS credentials.',
  };
}

export async function queryExternalLibraryCatalog(query = '') {
  const opdsUrl = (process.env.EXTERNAL_LIBRARY_OPDS_URL || '').trim();
  const apiKey = (process.env.EXTERNAL_LIBRARY_API_KEY || '').trim();

  if (!opdsUrl) {
    return {
      configured: false,
      mode: 'internal_institutional_library_independent',
      query,
      entries: [],
      message: 'External OPDS URL not configured; internal institutional circulation remains fully operational.',
    };
  }

  try {
    const url = new URL(opdsUrl);
    if (query) url.searchParams.set('q', query);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json, application/atom+xml',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const rawText = await res.text();
    let parsed = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { rawFeedPreview: rawText.slice(0, 500) };
    }
    return {
      configured: true,
      mode: 'opds_federated',
      query,
      data: parsed,
    };
  } catch {
    return {
      configured: true,
      mode: 'opds_fallback_internal_only',
      query,
      entries: [],
      message: 'External library feed could not be reached; internal catalog remains available.',
    };
  }
}
