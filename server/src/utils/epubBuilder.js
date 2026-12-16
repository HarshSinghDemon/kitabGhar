import zlib from 'node:zlib';

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const rawBuf = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, 'utf8');
    const store = entry.store === true;
    const compressed = store ? rawBuf : zlib.deflateRawSync(rawBuf);
    const method = store ? 0 : 8;
    const crc = crc32(rawBuf);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(rawBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSubstantialChapters({ title, author, genre, summary, description }) {
  const safeAuthor = author || 'Editorial Collective';
  const safeGenre = genre || 'Literature';
  const intro = summary || `${title} explores enduring themes in ${safeGenre.toLowerCase()}.`;
  const detail =
    description ||
    `Written by ${safeAuthor}, this edition brings together structured chapters, careful typography, and cross-device reading synchronization.`;

  const chapterThemes = [
    'Opening & Premise',
    'Foundations & Context',
    'The Turning Point',
    'Patterns Beneath the Surface',
    'Conversations in the Archive',
    'Trials & Discoveries',
    'Convergence',
    'Closing Reflections',
  ];

  return chapterThemes.map((label, idx) => ({
    heading: `Chapter ${idx + 1} — ${label}`,
    paragraphs: [
      `${title} — ${label}. ${idx === 0 ? intro : `Continuing the progression of ${title}, this chapter examines the core ideas shaped by ${safeAuthor}.`}`,
      `${detail} Readers following ${safeGenre.toLowerCase()} works will notice how each section builds deliberate momentum across scenes, arguments, and historical detail.`,
      `Across the quiet reading room, marginalia and annotations accumulate alongside the main text. Whether read in a single sitting or revisited across scheduled evening sessions, every passage rewards unhurried attention.`,
      `In this ${idx + 1}th part of the volume, characters and concepts alike confront new constraints—testing earlier assumptions against fresh evidence, memory, and consequence.`,
      `KitabGhar preserves your exact page and chapter location here, allowing seamless transitions between desktop spread view, mobile reading, and text-to-speech playback.`,
    ],
  }));
}

export function txtToChapters(rawText, maxChapters = 30) {
  const cleaned = String(rawText || '').replace(/\r\n/g, '\n');
  const lines = cleaned.split('\n');
  const chapterRegex = /^(chapter|book|part|letter|act|section)\s+([ivxlcdm0-9]+|[a-z]+)/i;
  const chapters = [];
  let currentHeading = 'Opening';
  let currentParas = [];
  let buffer = [];

  const flushPara = () => {
    const text = buffer.join(' ').trim();
    if (text.length > 0) currentParas.push(text);
    buffer = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (chapterRegex.test(trimmed) && trimmed.length < 90 && currentParas.length > 2) {
      flushPara();
      chapters.push({ heading: currentHeading, paragraphs: currentParas });
      currentHeading = trimmed;
      currentParas = [];
      if (chapters.length >= maxChapters) break;
    } else if (!trimmed) {
      flushPara();
    } else {
      buffer.push(trimmed);
    }
  }
  flushPara();
  if (currentParas.length > 0 && chapters.length < maxChapters) {
    chapters.push({ heading: currentHeading, paragraphs: currentParas });
  }
  return chapters.filter((c) => c.paragraphs.length > 0);
}

export function buildValidEpubBuffer({ title, author, genre, summary, description, slug, chapters }) {
  const safeTitle = escapeXml(title);
  const safeAuthor = escapeXml(author || 'KitabGhar Editions');
  const bookChapters =
    Array.isArray(chapters) && chapters.length > 0
      ? chapters
      : buildSubstantialChapters({ title, author, genre, summary, description });

  const entries = [
    { name: 'mimetype', data: 'application/epub+zip', store: true },
    {
      name: 'META-INF/container.xml',
      data: `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`,
    },
  ];

  const manifestItems = [];
  const spineItems = [];
  const navPoints = [];

  bookChapters.forEach((ch, idx) => {
    const fileId = `ch${idx + 1}`;
    const filename = `chapter-${idx + 1}.xhtml`;
    manifestItems.push(
      `    <item id="${fileId}" href="${filename}" media-type="application/xhtml+xml"/>`
    );
    spineItems.push(`    <itemref idref="${fileId}"/>`);
    navPoints.push(
      `    <navPoint id="nav-${idx + 1}" playOrder="${idx + 1}">
      <navLabel><text>${escapeXml(ch.heading)}</text></navLabel>
      <content src="${filename}"/>
    </navPoint>`
    );

    const bodyParas = (ch.paragraphs || [])
      .map((p) => `    <p>${escapeXml(p)}</p>`)
      .join('\n');

    entries.push({
      name: `OEBPS/${filename}`,
      data: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>${escapeXml(ch.heading)}</title>
  <style>
    body { font-family: Georgia, serif; line-height: 1.75; padding: 1.5rem; color: #1F1E1C; }
    h1 { font-size: 1.5rem; margin-bottom: 1rem; }
    p { margin-bottom: 1rem; text-align: justify; }
  </style>
</head>
<body>
  <h1>${escapeXml(ch.heading)}</h1>
${bodyParas}
</body>
</html>`,
    });
  });

  entries.push({
    name: 'OEBPS/toc.ncx',
    data: `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="kitabghar-${escapeXml(slug || 'book')}"/>
  </head>
  <docTitle><text>${safeTitle}</text></docTitle>
  <navMap>
${navPoints.join('\n')}
  </navMap>
</ncx>`,
  });

  entries.push({
    name: 'OEBPS/content.opf',
    data: `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId" version="2.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${safeTitle}</dc:title>
    <dc:creator>${safeAuthor}</dc:creator>
    <dc:language>en</dc:language>
    <dc:identifier id="BookId">kitabghar-${escapeXml(slug || 'book')}</dc:identifier>
  </metadata>
  <manifest>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
${manifestItems.join('\n')}
  </manifest>
  <spine toc="ncx">
${spineItems.join('\n')}
  </spine>
</package>`,
  });

  return buildZipBuffer(entries);
}

const COVER_PALETTES = [
  ['#6D1D16', '#1D0705', '#E2A856'],
  ['#183326', '#07110C', '#9AE6B4'],
  ['#2A4258', '#0F1720', '#CBD5E1'],
  ['#182B49', '#09111F', '#DF6C6C'],
  ['#4B7A5B', '#111E17', '#D4E4D1'],
  ['#A91D22', '#230607', '#F8FAFC'],
  ['#28243A', '#0F0D18', '#DF6C6C'],
];

export function buildSvgCover({ title, author, subtitle, index = 0 }) {
  const [c1, c2, accent] = COVER_PALETTES[index % COVER_PALETTES.length];
  const words = String(title || 'Untitled').split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 18 && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  }
  if (cur) lines.push(cur);
  const displayLines = lines.slice(0, 4);

  const titleSvg = displayLines
    .map(
      (line, i) =>
        `<text x="200" y="${235 + i * 38}" text-anchor="middle" fill="#FAF8F4" font-family="Georgia, serif" font-size="30" font-weight="600">${escapeXml(line)}</text>`
    )
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="600" fill="url(#bg)"/>
  <rect x="22" y="22" width="356" height="556" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5"/>
  <circle cx="200" cy="140" r="34" fill="none" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.75"/>
  <circle cx="200" cy="140" r="20" fill="${accent}" fill-opacity="0.2"/>
  <text x="200" y="64" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="11" letter-spacing="3">${escapeXml((author || 'KITABGHAR').toUpperCase())}</text>
  ${titleSvg}
  ${subtitle ? `<text x="200" y="425" text-anchor="middle" fill="#FAF8F4" fill-opacity="0.78" font-family="Georgia, serif" font-style="italic" font-size="16">${escapeXml(subtitle)}</text>` : ''}
  <line x1="120" y1="505" x2="280" y2="505" stroke="${accent}" stroke-opacity="0.45" stroke-width="1"/>
  <text x="200" y="535" text-anchor="middle" fill="#FAF8F4" fill-opacity="0.65" font-family="sans-serif" font-size="10" letter-spacing="2.5">KITABGHAR COLLECTOR EDITION</text>
</svg>`;
}
