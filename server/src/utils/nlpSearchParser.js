const CONVERSATIONAL_PREFIXES =
  /^(?:find|show me|search for|looking for|recommend|give me|get me|i want|books about|ebooks about)\s+/i;

const STOP_WORDS = new Set([
  'find',
  'show',
  'me',
  'books',
  'book',
  'ebooks',
  'ebook',
  'novels',
  'novel',
  'about',
  'for',
  'with',
  'under',
  'below',
  'less',
  'than',
  'above',
  'over',
  'rupees',
  'rs',
  'inr',
  'the',
  'a',
  'an',
  'and',
  'or',
  'in',
  'on',
  'of',
  'to',
  'friendly',
  'popular',
  'top',
  'rated',
  'best',
  'newest',
  'latest',
  'free',
  'cheap',
]);

export function parseNaturalLanguageQuery(rawInput = '') {
  const original = String(rawInput || '').trim();
  if (!original) {
    return { isConversational: false, keywords: [], extractedFilters: {}, searchText: '' };
  }

  const lower = original.toLowerCase();
  const extractedFilters = {};

  // Price intent: "under 500 rupees", "below 300", "less than 400"
  const underMatch = lower.match(/(?:under|below|less than)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)/i);
  if (underMatch) {
    extractedFilters.maxPrice = Number(underMatch[1]);
  }

  const aboveMatch = lower.match(/(?:above|over|more than)\s*(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)/i);
  if (aboveMatch) {
    extractedFilters.minPrice = Number(aboveMatch[1]);
  }

  if (/\bfree\b/.test(lower)) {
    extractedFilters.freeOnly = true;
  }

  if (/\b(?:popular|bestseller|trending)\b/.test(lower)) {
    extractedFilters.sort = 'popular';
  } else if (/\b(?:top rated|best rated|highest rated)\b/.test(lower)) {
    extractedFilters.sort = 'rating';
  } else if (/\b(?:new|newest|latest|recent)\b/.test(lower)) {
    extractedFilters.sort = 'newest';
  }

  // Strip price clause and conversational prefix to extract clean topic keywords
  const stripped = lower
    .replace(CONVERSATIONAL_PREFIXES, '')
    .replace(/(?:under|below|less than|above|over|more than)\s*(?:₹|rs\.?|inr)?\s*\d+(?:\.\d+)?\s*(?:rupees|rs|inr)?/gi, '')
    .replace(/[?.!,]/g, ' ');

  const tokens = stripped
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  // Handle compound modifiers like "beginner-friendly" -> ["beginner"]
  const keywords = [];
  for (const token of tokens) {
    for (const part of token.split('-')) {
      if (part.length >= 2 && !STOP_WORDS.has(part) && !keywords.includes(part)) {
        keywords.push(part);
      }
    }
  }

  const isConversational =
    CONVERSATIONAL_PREFIXES.test(original) ||
    Object.keys(extractedFilters).length > 0 ||
    tokens.length >= 3;

  return {
    isConversational,
    keywords,
    extractedFilters,
    searchText: keywords.join(' '),
  };
}
