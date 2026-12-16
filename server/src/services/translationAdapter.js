export function getTranslationAdapterStatus() {
  const endpoint = (process.env.TRANSLATION_API_ENDPOINT || '').trim();
  const apiKey = (process.env.TRANSLATION_API_KEY || '').trim();
  const configured = Boolean(endpoint && apiKey);

  return {
    configured,
    fallbackActive: true,
    mode: configured ? 'external_translation_api' : 'optional_unconfigured_original_language',
    endpointConfigured: Boolean(endpoint),
    message: configured
      ? 'External language translation API is configured.'
      : 'Translation service is optional. KitabGhar serves original edition text seamlessly without translation credentials.',
  };
}

export async function translateTextWithFallback({ text = '', targetLanguage = 'en', sourceLanguage = 'auto' } = {}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    return {
      translated: false,
      mode: 'empty_input',
      targetLanguage,
      text: '',
    };
  }

  const endpoint = (process.env.TRANSLATION_API_ENDPOINT || '').trim();
  const apiKey = (process.env.TRANSLATION_API_KEY || '').trim();
  if (!endpoint || !apiKey) {
    return {
      translated: false,
      mode: 'optional_unconfigured_original_language',
      sourceLanguage,
      targetLanguage,
      text: cleanText,
      message: 'External translation credentials are not configured; returning original text.',
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ q: cleanText, source: sourceLanguage, target: targetLanguage }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload = await res.json();
    return {
      translated: true,
      mode: 'external_translation_api',
      sourceLanguage,
      targetLanguage,
      text: payload.translatedText || payload.text || cleanText,
    };
  } catch {
    return {
      translated: false,
      mode: 'fallback_original_language',
      sourceLanguage,
      targetLanguage,
      text: cleanText,
      message: 'Translation API unavailable; displaying original edition text.',
    };
  }
}
