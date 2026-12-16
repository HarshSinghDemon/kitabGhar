import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import env from '../config/env.js';
import models from '../models/index.js';
import { buildSvgCover, buildValidEpubBuffer, txtToChapters } from '../utils/epubBuilder.js';
import { getStorageAdapter } from './storageAdapter.js';

const USER_AGENT = 'KitabGhar/1.0 (https://kitabghar.local; editorial@kitabghar.local)';

const CURATED_CATALOG = [
  {
    title: 'Pride and Prejudice',
    slug: 'pride-and-prejudice',
    subtitle: 'Annotated Classic Edition',
    authorName: 'Jane Austen',
    authorBio: 'English novelist known for her sharp social commentary and enduring literary classics.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'literature-fiction',
    genre: 'Classic Literature',
    isbn: '9780141439518',
    openLibraryIsbn: '9780141439518',
    gutendexId: 1342,
    pageCount: 384,
    price: 0,
    isFeatured: true,
    isTrending: true,
    downloadsCount: 4120,
    averageRating: 4.9,
    summary:
      'Elizabeth Bennet navigates manners, upbringing, morality, and marriage in Regency-era Hertfordshire.',
    description:
      'Pride and Prejudice follows the spirited Elizabeth Bennet as she spars with the proud Fitzwilliam Darcy.\n\nPreserved from the Project Gutenberg public-domain archive and formatted cleanly for KitabGhar online reading.',
  },
  {
    title: "Alice's Adventures in Wonderland",
    slug: 'alices-adventures-in-wonderland',
    subtitle: 'Illustrated Edition',
    authorName: 'Lewis Carroll',
    authorBio: 'English author, mathematician, and logician celebrated for whimsical literary fantasy.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'fantasy',
    genre: 'Literary Fantasy',
    isbn: '9780141439761',
    openLibraryIsbn: '9780141439761',
    gutendexId: 11,
    pageCount: 192,
    price: 0,
    isFeatured: true,
    isTrending: true,
    downloadsCount: 3680,
    averageRating: 4.8,
    summary:
      'Alice tumbles down a rabbit hole into a subterranean realm of curious riddles, tea parties, and talking cards.',
    description:
      'One of the best-loved works of English nonsense literature, Alice’s Adventures in Wonderland blends wordplay, logic puzzles, and dreamlike imagination.\n\nIncluded in full EPUB format with chapter navigation.',
  },
  {
    title: 'Frankenstein',
    slug: 'frankenstein-or-the-modern-prometheus',
    subtitle: '1818 Public Domain Edition',
    authorName: 'Mary Shelley',
    authorBio: 'English novelist who pioneered Gothic science fiction with Frankenstein.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'literature-fiction',
    genre: 'Gothic Science Fiction',
    isbn: '9780141439471',
    openLibraryIsbn: '9780141439471',
    gutendexId: 84,
    pageCount: 280,
    price: 0,
    isFeatured: true,
    isTrending: false,
    downloadsCount: 2890,
    averageRating: 4.7,
    summary:
      'Victor Frankenstein’s ambition to conquer mortality gives rise to a tragic confrontation between creator and creation.',
    description:
      'Mary Shelley’s landmark novel examines scientific hubris, isolation, and responsibility across the Arctic icefields and Alpine valleys.',
  },
  {
    title: 'The Adventures of Sherlock Holmes',
    slug: 'adventures-of-sherlock-holmes',
    subtitle: 'Complete Baker Street Stories',
    authorName: 'Arthur Conan Doyle',
    authorBio: 'Scottish writer and physician who created detective Sherlock Holmes.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'literature-fiction',
    genre: 'Mystery & Detective',
    isbn: '9780140437713',
    openLibraryIsbn: '9780140437713',
    gutendexId: 1661,
    pageCount: 312,
    price: 0,
    isFeatured: false,
    isTrending: true,
    downloadsCount: 3420,
    averageRating: 4.85,
    summary:
      'Twelve classic mysteries solved by Sherlock Holmes and Dr. John Watson at 221B Baker Street.',
    description:
      'From A Scandal in Bohemia to The Speckled Band, Arthur Conan Doyle’s deductive stories remain foundational mystery fiction.',
  },
  {
    title: 'The Great Gatsby',
    slug: 'the-great-gatsby',
    subtitle: 'Jazz Age Classic',
    authorName: 'F. Scott Fitzgerald',
    authorBio: 'American novelist chronicling the Jazz Age.',
    publisherName: 'Vanguard Literary House',
    categorySlug: 'literature-fiction',
    genre: 'Classic Fiction',
    isbn: '9780743273565',
    openLibraryIsbn: '9780743273565',
    gutendexId: 64317,
    pageCount: 208,
    price: 0,
    isFeatured: false,
    isTrending: true,
    downloadsCount: 2950,
    averageRating: 4.75,
    summary:
      'Nick Carraway observes the glittering illusion and tragic longing of Jay Gatsby across Long Island.',
    description:
      'Set in the summer of 1922, The Great Gatsby explores wealth, reinvention, and memory.',
  },
  {
    title: 'The World of Ice and Fire',
    slug: 'the-world-of-ice-and-fire',
    subtitle: 'Untold History of Westeros',
    authorName: 'George R.R. Martin',
    authorBio: 'American novelist and screenwriter known for A Song of Ice and Fire.',
    publisherName: 'Bloomsbury Digital Press',
    categorySlug: 'fantasy',
    genre: 'Epic Fantasy',
    isbn: '9780553805444',
    openLibraryIsbn: '9780553805444',
    pageCount: 336,
    price: 0,
    isFeatured: true,
    isTrending: true,
    downloadsCount: 4850,
    averageRating: 4.85,
    summary:
      'An archival chronicle of the Seven Kingdoms, dragonlords, and ancient houses across Westeros and Essos.',
    description:
      'Compiled with maester annals and lineage charts, The World of Ice and Fire illuminates centuries of dynastic history.',
  },
  {
    title: 'Fire & Blood',
    slug: 'fire-and-blood',
    subtitle: 'A Game of Thrones series',
    authorName: 'George R.R. Martin',
    authorBio: 'American novelist and screenwriter known for A Song of Ice and Fire.',
    publisherName: 'Bloomsbury Digital Press',
    categorySlug: 'fantasy',
    genre: 'Epic Fantasy',
    isbn: '9781524796280',
    openLibraryIsbn: '9781524796280',
    pageCount: 736,
    price: 0,
    isFeatured: true,
    isTrending: true,
    downloadsCount: 4610,
    averageRating: 4.82,
    summary:
      '"Fire and Blood" tells the story of the Targaryen dynasty in Westeros, chronicling the conquest of the Seven Kingdoms by House Targaryen.',
    description:
      '"Fire and Blood" tells the story of the Targaryen dynasty in Westeros, chronicling the conquest of the Seven Kingdoms by House Targaryen. It also covers the Targaryen civil war known as the Dance of the Dragons.',
  },
  {
    title: "The Wise Man's Fear",
    slug: 'the-wise-mans-fear',
    subtitle: 'The Kingkiller Chronicle: Day Two',
    authorName: 'Patrick Rothfuss',
    authorBio: 'American author of epic fantasy celebrated for lyrical prose.',
    publisherName: 'Bloomsbury Digital Press',
    categorySlug: 'fantasy',
    genre: 'Epic Fantasy',
    isbn: '9780756404734',
    openLibraryIsbn: '9780756404734',
    pageCount: 994,
    price: 0,
    isFeatured: true,
    isTrending: true,
    downloadsCount: 4320,
    averageRating: 4.88,
    summary:
      'Kvothe continues his journey from the University to distant courts in pursuit of arcane truth and music.',
    description:
      'An expansive second volume filled with university rivalries, quiet inns, and ancient secrets.',
  },
  {
    title: 'The Chronicles of Narnia',
    slug: 'the-chronicles-of-narnia',
    subtitle: 'The Lion, the Witch and the Wardrobe',
    authorName: 'C.S. Lewis',
    authorBio: 'British scholar and novelist renowned for The Chronicles of Narnia.',
    publisherName: 'Vanguard Literary House',
    categorySlug: 'fantasy',
    genre: 'Classic Fantasy',
    isbn: '9780064471190',
    openLibraryIsbn: '9780064471190',
    pageCount: 206,
    price: 0,
    isFeatured: false,
    isTrending: true,
    downloadsCount: 3910,
    averageRating: 4.9,
    summary:
      'Four siblings step through a wardrobe into a snowbound land awaiting the return of spring.',
    description:
      'A timeless fantasy about courage, forgiveness, and wonder.',
  },
  {
    title: 'Dracula',
    slug: 'dracula',
    subtitle: 'Gothic Horror Classic',
    authorName: 'Bram Stoker',
    authorBio: 'Irish author best known for his 1897 Gothic horror novel Dracula.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'literature-fiction',
    genre: 'Gothic Horror',
    isbn: '9780141439846',
    openLibraryIsbn: '9780141439846',
    gutendexId: 345,
    pageCount: 418,
    price: 0,
    isFeatured: true,
    isTrending: true,
    downloadsCount: 3820,
    averageRating: 4.8,
    summary: 'Jonathan Harker’s business trip to Transylvania uncovers an ancient vampire’s dark design on London.',
    description: 'Told through journals, letters, and ship logs, Dracula remains a landmark of epistolary Gothic fiction.',
  },
  {
    title: 'Moby-Dick',
    slug: 'moby-dick',
    subtitle: 'Or, The Whale',
    authorName: 'Herman Melville',
    authorBio: 'American novelist, short story writer, and poet of the American Renaissance.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'literature-fiction',
    genre: 'Maritime Adventure',
    isbn: '9780142437247',
    openLibraryIsbn: '9780142437247',
    gutendexId: 2701,
    pageCount: 624,
    price: 0,
    isFeatured: false,
    isTrending: true,
    downloadsCount: 3190,
    averageRating: 4.7,
    summary: 'Ishmael sails aboard the Pequod under Captain Ahab’s obsessive pursuit of the white whale.',
    description: 'An epic meditation on obsession, fate, and the sea.',
  },
  {
    title: 'The Time Machine',
    slug: 'the-time-machine',
    subtitle: 'An Invention',
    authorName: 'H.G. Wells',
    authorBio: 'English writer prolific in science fiction, history, and social commentary.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'science-space',
    genre: 'Science Fiction',
    isbn: '9780141439976',
    openLibraryIsbn: '9780141439976',
    gutendexId: 35,
    pageCount: 128,
    price: 0,
    isFeatured: false,
    isTrending: true,
    downloadsCount: 3410,
    averageRating: 4.75,
    summary: 'A Victorian scientist builds a machine to travel to the year AD 802,701.',
    description: 'The foundational novella that popularized the concept of mechanical time travel.',
  },
  {
    title: 'The War of the Worlds',
    slug: 'the-war-of-the-worlds',
    subtitle: 'Martian Invasion Chronicle',
    authorName: 'H.G. Wells',
    authorBio: 'English writer prolific in science fiction, history, and social commentary.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'science-space',
    genre: 'Science Fiction',
    isbn: '9780141441030',
    openLibraryIsbn: '9780141441030',
    gutendexId: 36,
    pageCount: 216,
    price: 0,
    isFeatured: false,
    isTrending: false,
    downloadsCount: 2740,
    averageRating: 4.7,
    summary: 'Cylinders fall from Mars onto Surrey, heralding humanity’s struggle for survival.',
    description: 'One of the earliest stories detailing a conflict between mankind and an extraterrestrial race.',
  },
  {
    title: 'Meditations',
    slug: 'meditations-marcus-aurelius',
    subtitle: 'Stoic Philosophy',
    authorName: 'Marcus Aurelius',
    authorBio: 'Roman Emperor and Stoic philosopher.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'history-philosophy',
    genre: 'Philosophy',
    isbn: '9780140449334',
    openLibraryIsbn: '9780140449334',
    gutendexId: 2680,
    pageCount: 254,
    price: 0,
    isFeatured: false,
    isTrending: true,
    downloadsCount: 4100,
    averageRating: 4.9,
    summary: 'Private philosophical notebooks on Stoic duty, clarity, and inner calm.',
    description: 'Written while on military campaign, Meditations remains one of the most influential works of Stoic philosophy.',
  },
  {
    title: 'The Art of War',
    slug: 'the-art-of-war',
    subtitle: 'Classical Strategy Treatise',
    authorName: 'Sun Tzu',
    authorBio: 'Ancient Chinese military strategist and philosopher.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'history-philosophy',
    genre: 'History & Strategy',
    isbn: '9781590302255',
    openLibraryIsbn: '9781590302255',
    gutendexId: 132,
    pageCount: 164,
    price: 0,
    isFeatured: false,
    isTrending: false,
    downloadsCount: 3560,
    averageRating: 4.8,
    summary: 'Thirteen chapters on strategy, adaptability, and asymmetric leadership.',
    description: 'An ancient Chinese military treatise translated into English with commentary.',
  },
  {
    title: 'The Odyssey',
    slug: 'the-odyssey-homer',
    subtitle: 'Classical Epic',
    authorName: 'Homer',
    authorBio: 'Ancient Greek epic poet.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'history-philosophy',
    genre: 'Classical Epic',
    isbn: '9780140268867',
    openLibraryIsbn: '9780140268867',
    gutendexId: 1727,
    pageCount: 541,
    price: 0,
    isFeatured: false,
    isTrending: false,
    downloadsCount: 2890,
    averageRating: 4.85,
    summary: 'Odysseus journeys ten years across perilous seas to return home to Ithaca.',
    description: 'One of two major ancient Greek epic poems attributed to Homer.',
  },
  {
    title: 'A Tale of Two Cities',
    slug: 'a-tale-of-two-cities',
    subtitle: 'London and Paris',
    authorName: 'Charles Dickens',
    authorBio: 'English novelist and social critic of the Victorian era.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'literature-fiction',
    genre: 'Historical Fiction',
    isbn: '9780141439600',
    openLibraryIsbn: '9780141439600',
    gutendexId: 98,
    pageCount: 448,
    price: 0,
    isFeatured: false,
    isTrending: false,
    downloadsCount: 3120,
    averageRating: 4.8,
    summary: 'Set in London and Paris before and during the French Revolution.',
    description: 'A sweeping historical drama of sacrifice, resurrection, and upheaval.',
  },
  {
    title: 'The Picture of Dorian Gray',
    slug: 'the-picture-of-dorian-gray',
    subtitle: 'Uncensored Edition',
    authorName: 'Oscar Wilde',
    authorBio: 'Irish poet and playwright celebrated for wit and aestheticism.',
    publisherName: 'Project Gutenberg Digital Archive',
    categorySlug: 'literature-fiction',
    genre: 'Philosophical Fiction',
    isbn: '9780141439570',
    openLibraryIsbn: '9780141439570',
    gutendexId: 174,
    pageCount: 256,
    price: 0,
    isFeatured: false,
    isTrending: true,
    downloadsCount: 3670,
    averageRating: 4.82,
    summary: 'A young man remains eternally youthful while his painted portrait ages with every sin.',
    description: 'Oscar Wilde’s only novel, examining beauty, vanity, and moral consequence.',
  },
];

async function fetchBufferWithTimeout(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    const arr = await res.arrayBuffer();
    return { buffer: Buffer.from(arr), contentType };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function ingestCoverFile(storage, item, index) {
  const coversDir = storage.resolvePath('covers');
  fs.mkdirSync(coversDir, { recursive: true });

  const jpgKey = `covers/${item.slug}.jpg`;
  const svgKey = `covers/${item.slug}.svg`;

  if (storage.exists(jpgKey)) {
    return `${item.slug}.jpg`;
  }

  if (item.openLibraryIsbn) {
    const coverUrl = `https://covers.openlibrary.org/b/isbn/${item.openLibraryIsbn}-L.jpg?default=false`;
    const fetched = await fetchBufferWithTimeout(coverUrl, 7000);
    if (
      fetched &&
      fetched.contentType.includes('image') &&
      fetched.buffer.length > 2500
    ) {
      fs.writeFileSync(storage.resolvePath(jpgKey), fetched.buffer);
      return `${item.slug}.jpg`;
    }
  }

  if (item.gutendexId) {
    const pgUrl = `https://www.gutenberg.org/cache/epub/${item.gutendexId}/pg${item.gutendexId}.cover.medium.jpg`;
    const fetched = await fetchBufferWithTimeout(pgUrl, 7000);
    if (
      fetched &&
      fetched.contentType.includes('image') &&
      fetched.buffer.length > 2000
    ) {
      fs.writeFileSync(storage.resolvePath(jpgKey), fetched.buffer);
      return `${item.slug}.jpg`;
    }
  }

  // Fallback: generate local crisp editorial SVG cover
  const svg = buildSvgCover({
    title: item.title,
    author: item.authorName,
    subtitle: item.subtitle,
    index,
  });
  fs.writeFileSync(storage.resolvePath(svgKey), svg, 'utf8');
  return `${item.slug}.svg`;
}

async function ingestBookEpub(storage, item) {
  const ebooksDir = storage.resolvePath('ebooks');
  fs.mkdirSync(ebooksDir, { recursive: true });

  const relKey = `ebooks/${item.slug}.epub`;
  const absPath = storage.resolvePath(relKey);

  if (fs.existsSync(absPath) && fs.statSync(absPath).size >= 7000) {
    const buf = fs.readFileSync(absPath);
    return {
      storagePath: relKey,
      fileSizeBytes: buf.length,
      checksumSha256: crypto.createHash('sha256').update(buf).digest('hex'),
      source: 'cached',
    };
  }

  if (item.gutendexId) {
    const epubUrl = `https://www.gutenberg.org/ebooks/${item.gutendexId}.epub3.images`;
    const fetched = await fetchBufferWithTimeout(epubUrl, 10000);
    if (fetched && fetched.buffer.length > 8000) {
      fs.writeFileSync(absPath, fetched.buffer);
      return {
        storagePath: relKey,
        fileSizeBytes: fetched.buffer.length,
        checksumSha256: crypto.createHash('sha256').update(fetched.buffer).digest('hex'),
        source: 'gutenberg',
      };
    }

    const txtUrl = `https://www.gutenberg.org/cache/epub/${item.gutendexId}/pg${item.gutendexId}.txt`;
    const txtFetched = await fetchBufferWithTimeout(txtUrl, 10000);
    if (txtFetched && txtFetched.buffer.length > 10000) {
      const chapters = txtToChapters(txtFetched.buffer.toString('utf8'), 25);
      if (chapters.length > 1) {
        const epubBuf = buildValidEpubBuffer({
          title: item.title,
          author: item.authorName,
          genre: item.genre,
          summary: item.summary,
          description: item.description,
          slug: item.slug,
          chapters,
        });
        fs.writeFileSync(absPath, epubBuf);
        return {
          storagePath: relKey,
          fileSizeBytes: epubBuf.length,
          checksumSha256: crypto.createHash('sha256').update(epubBuf).digest('hex'),
          source: 'gutenberg_txt_epub',
        };
      }
    }
  }

  const epubBuf = buildValidEpubBuffer({
    title: item.title,
    author: item.authorName,
    genre: item.genre,
    summary: item.summary,
    description: item.description,
    slug: item.slug,
  });
  fs.writeFileSync(absPath, epubBuf);
  return {
    storagePath: relKey,
    fileSizeBytes: epubBuf.length,
    checksumSha256: crypto.createHash('sha256').update(epubBuf).digest('hex'),
    source: 'generated_epub',
  };
}

export async function runBookCatalogIngestion({ skipNetwork = false } = {}) {
  const storage = getStorageAdapter('local');
  const results = [];

  for (let i = 0; i < CURATED_CATALOG.length; i += 1) {
    const item = CURATED_CATALOG[i];
    const effectiveItem = skipNetwork
      ? { ...item, openLibraryIsbn: null, gutendexId: null }
      : item;

    const [category] = await models.Category.findOrCreate({
      where: { slug: item.categorySlug },
      defaults: {
        name: item.categorySlug
          .split('-')
          .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
          .join(' '),
        slug: item.categorySlug,
        description: `${item.genre} collection`,
      },
    });

    const [author] = await models.Author.findOrCreate({
      where: { penName: item.authorName },
      defaults: {
        penName: item.authorName,
        biography: item.authorBio,
        verified: true,
      },
    });

    const [publisher] = await models.Publisher.findOrCreate({
      where: { name: item.publisherName },
      defaults: {
        name: item.publisherName,
        verified: true,
      },
    });

    const coverFile = await ingestCoverFile(storage, effectiveItem, i);
    const epubMeta = await ingestBookEpub(storage, effectiveItem);

    let ebook = await models.Ebook.findOne({ where: { slug: item.slug } });
    if (!ebook) {
      ebook = await models.Ebook.create({
        title: item.title,
        slug: item.slug,
        subtitle: item.subtitle,
        isbn: item.isbn,
        genre: item.genre,
        summary: item.summary,
        description: item.description,
        language: 'Standard English (USA & UK)',
        pageCount: item.pageCount,
        edition: 'Collector Edition',
        price: item.price,
        currency: 'INR',
        status: 'published',
        drmProtected: false,
        authorId: author.id,
        publisherId: publisher.id,
        categoryId: category.id,
        publishedAt: new Date(),
        averageRating: item.averageRating,
        reviewCount: 4,
        downloadsCount: item.downloadsCount,
        isFeatured: item.isFeatured,
        isTrending: item.isTrending,
      });
    } else {
      await ebook.update({
        subtitle: item.subtitle,
        summary: item.summary,
        description: item.description,
        pageCount: item.pageCount,
        status: 'published',
        isFeatured: item.isFeatured,
        isTrending: item.isTrending,
        downloadsCount: Math.max(ebook.downloadsCount || 0, item.downloadsCount),
      });
    }

    const coverUrl = `${env.apiPrefix}/books/${ebook.id}/cover?file=${encodeURIComponent(coverFile)}`;
    await ebook.update({ coverImageUrl: coverUrl });

    const existingFile = await models.EbookFile.findOne({
      where: { ebookId: ebook.id, format: 'epub', isSample: false },
    });
    if (existingFile) {
      await existingFile.update({
        storagePath: epubMeta.storagePath,
        fileSizeBytes: epubMeta.fileSizeBytes,
        checksumSha256: epubMeta.checksumSha256,
      });
    } else {
      await models.EbookFile.create({
        ebookId: ebook.id,
        format: 'epub',
        storagePath: epubMeta.storagePath,
        fileSizeBytes: epubMeta.fileSizeBytes,
        checksumSha256: epubMeta.checksumSha256,
        isSample: false,
      });
    }

    results.push({
      id: ebook.id,
      slug: ebook.slug,
      coverFile,
      epubSource: epubMeta.source,
    });
  }

  // Ensure every existing published book in MySQL also has a valid cover file + EPUB on disk
  const allExisting = await models.Ebook.findAll({
    include: [
      { model: models.Author, as: 'author' },
      { model: models.EbookFile, as: 'files' },
    ],
  });

  for (let idx = 0; idx < allExisting.length; idx += 1) {
    const existingBook = allExisting[idx];
    const hasCoverOnDisk =
      existingBook.coverImageUrl &&
      existingBook.coverImageUrl.includes('/cover?file=') &&
      fs.existsSync(
        storage.resolvePath(
          `covers/${path.basename(decodeURIComponent(existingBook.coverImageUrl.split('file=')[1] || ''))}`
        )
      );

    if (!hasCoverOnDisk) {
      const coverFile = await ingestCoverFile(
        storage,
        {
          slug: existingBook.slug,
          title: existingBook.title,
          subtitle: existingBook.subtitle,
          authorName: existingBook.author?.penName || 'KitabGhar',
          openLibraryIsbn: skipNetwork ? null : existingBook.isbn,
        },
        idx + CURATED_CATALOG.length
      );
      await existingBook.update({
        coverImageUrl: `${env.apiPrefix}/books/${existingBook.id}/cover?file=${encodeURIComponent(coverFile)}`,
      });
    }

    const fullEpub = (existingBook.files || []).find((f) => f.format === 'epub' && !f.isSample);
    const epubAbs = fullEpub ? storage.resolvePath(fullEpub.storagePath) : null;
    const epubMissingOrStub =
      !fullEpub || !fs.existsSync(epubAbs) || fs.statSync(epubAbs).size < 7000;

    if (!existingBook.pageCount || existingBook.pageCount < 40) {
      await existingBook.update({ pageCount: 240 });
    }

    if (epubMissingOrStub) {
      const epubMeta = await ingestBookEpub(storage, {
        slug: existingBook.slug,
        title: existingBook.title,
        genre: existingBook.genre,
        authorName: existingBook.author?.penName || 'KitabGhar',
        summary: existingBook.summary,
        description: existingBook.description,
      });
      if (fullEpub) {
        await fullEpub.update({
          storagePath: epubMeta.storagePath,
          fileSizeBytes: epubMeta.fileSizeBytes,
          checksumSha256: epubMeta.checksumSha256,
        });
      } else {
        await models.EbookFile.create({
          ebookId: existingBook.id,
          format: 'epub',
          storagePath: epubMeta.storagePath,
          fileSizeBytes: epubMeta.fileSizeBytes,
          checksumSha256: epubMeta.checksumSha256,
          isSample: false,
        });
      }
    }
  }

  return results;
}
