export function getPartnerBookstoreStatus() {
  const apiUrl = (process.env.PARTNER_BOOKSTORE_API_URL || '').trim();
  const apiKey = (process.env.PARTNER_BOOKSTORE_API_KEY || '').trim();
  const configured = Boolean(apiUrl && apiKey);

  return {
    configured,
    fallbackActive: true,
    mode: configured ? 'partner_api_and_catalog_links' : 'credential_free_external_links',
    message: configured
      ? 'Partner Bookstore API connected alongside external catalog links.'
      : 'Providing credential-free external bookstore and print catalog lookup links.',
  };
}

export function getPartnerBookstoreLinks(book) {
  if (!book) return [];
  const isbn = encodeURIComponent(String(book.isbn || '').trim());
  const query = encodeURIComponent(
    [book.title, book.author?.penName].filter(Boolean).join(' ').trim()
  );

  const links = [
    {
      partner: 'Open Library',
      type: 'Catalog & Print Metadata',
      url: isbn
        ? `https://openlibrary.org/isbn/${isbn}`
        : `https://openlibrary.org/search?q=${query}`,
      requiresCredentials: false,
    },
    {
      partner: 'WorldCat Libraries',
      type: 'Print Library Locator',
      url: isbn
        ? `https://search.worldcat.org/search?q=bn:${isbn}`
        : `https://search.worldcat.org/search?q=${query}`,
      requiresCredentials: false,
    },
    {
      partner: 'Google Books',
      type: 'Print & Preview Reference',
      url: isbn
        ? `https://books.google.com/books?vid=ISBN${isbn}`
        : `https://books.google.com/books?q=${query}`,
      requiresCredentials: false,
    },
  ];

  const partnerUrl = (process.env.PARTNER_BOOKSTORE_API_URL || '').trim().replace(/\/+$/, '');
  if (partnerUrl) {
    links.unshift({
      partner: 'Configured Print Partner',
      type: 'Partner Storefront',
      url: isbn ? `${partnerUrl}/search?isbn=${isbn}` : `${partnerUrl}/search?q=${query}`,
      requiresCredentials: true,
    });
  }

  return links;
}
