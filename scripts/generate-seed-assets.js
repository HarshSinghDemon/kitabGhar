import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const coversDir = path.join(repoRoot, 'client', 'public', 'covers');
const sampleEbooksDir = path.join(repoRoot, 'server', 'uploads', 'ebooks');

fs.mkdirSync(coversDir, { recursive: true });
fs.mkdirSync(sampleEbooksDir, { recursive: true });

const books = [
  {
    slug: 'harry-potter-and-the-philosophers-stone',
    title: "Harry Potter and the Philosopher's Stone",
    subtitle: 'Book One of the Wizarding Chronicle',
    author: 'J.K. Rowling',
    category: 'Fantasy',
    bg: '#2A183D',
    accent: '#D4AF37',
    band: '#4C1D95',
  },
  {
    slug: 'harry-potter-and-the-chamber-of-secrets',
    title: 'Harry Potter and the Chamber of Secrets',
    subtitle: 'Book Two of the Wizarding Chronicle',
    author: 'J.K. Rowling',
    category: 'Fantasy',
    bg: '#162A2C',
    accent: '#E2B76D',
    band: '#2C4A4E',
  },
  {
    slug: 'clean-javascript-architecture',
    title: 'Clean JavaScript Architecture',
    subtitle: 'Modular Design Patterns for Modern Web Systems',
    author: 'Dr. Aarav Mehta',
    category: 'Computer Science',
    bg: '#1B1924',
    accent: '#A78BFA',
    band: '#3B2C59',
  },
  {
    slug: 'distributed-mysql-systems',
    title: 'Distributed MySQL Systems',
    subtitle: 'Indexing, Replication & High-Availability Design',
    author: 'Priya Nair',
    category: 'Computer Science',
    bg: '#1E293B',
    accent: '#C4B5FD',
    band: '#334155',
  },
  {
    slug: 'voyage-beyond-the-heliosphere',
    title: 'Voyage Beyond the Heliosphere',
    subtitle: 'Space Exploration & Deep-Space Astrophysics',
    author: 'Prof. Vikram Sarabhai',
    category: 'Science & Space',
    bg: '#111827',
    accent: '#F59E0B',
    band: '#1E1B4B',
  },
  {
    slug: 'cosmos-for-young-explorers',
    title: 'Cosmos for Young Explorers',
    subtitle: 'Illustrated Guide to Planets, Stars & Space Missions',
    author: 'Elena Vance',
    category: 'Science & Space',
    bg: '#1F2437',
    accent: '#FBBF24',
    band: '#4338CA',
  },
  {
    slug: 'the-archivist-of-jaipur',
    title: 'The Archivist of Jaipur',
    subtitle: 'A Novel of Manuscripts & Memory',
    author: 'Meera Krishnan',
    category: 'Literature & Fiction',
    bg: '#3B1F2B',
    accent: '#F3D5B5',
    band: '#6B2D46',
  },
  {
    slug: 'echoes-of-the-silk-road',
    title: 'Echoes of the Silk Road',
    subtitle: 'Trade, Libraries & Cultural Exchange',
    author: 'Tariq Al-Mansoor',
    category: 'History & Philosophy',
    bg: '#2D241E',
    accent: '#E6C79C',
    band: '#5C4433',
  },
  {
    slug: 'software-engineering-tools-and-techniques',
    title: 'Software Engineering Tools & Techniques',
    subtitle: 'SRS, UML, Testing, SCM & Risk Management',
    author: 'Prof. R.K. Sharma',
    category: 'Academic Textbooks',
    bg: '#231F32',
    accent: '#DDD6FE',
    band: '#5B21B6',
  },
  {
    slug: 'database-modeling-fundamentals',
    title: 'Database Modeling Fundamentals',
    subtitle: 'Entity-Relationship Design & Normalization',
    author: 'Ananya Deshmukh',
    category: 'Academic Textbooks',
    bg: '#1D2B24',
    accent: '#D1FAE5',
    band: '#2F4F40',
  },
  {
    slug: 'economics-of-digital-publishing',
    title: 'Economics of Digital Publishing',
    subtitle: 'Subscriptions, Royalties & Global Readership',
    author: 'Siddharth Rao',
    category: 'Business & Economics',
    bg: '#242029',
    accent: '#E9D5FF',
    band: '#4C1D95',
  },
  {
    slug: 'mindful-typography-and-reading',
    title: 'Mindful Typography & Reading',
    subtitle: 'Editorial Design for Screen & Print',
    author: 'Clara Lindqvist',
    category: 'Literature & Fiction',
    bg: '#2E2623',
    accent: '#FDE68A',
    band: '#57423B',
  },
];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapLines(text, maxChars = 20) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

for (const book of books) {
  const titleLines = wrapLines(book.title, 18);
  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="48" y="${170 + idx * 40}" font-family="Georgia, serif" font-size="30" font-weight="700" fill="#FAF8F5">${escapeXml(line)}</text>`
    )
    .join('\n  ');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="600" viewBox="0 0 420 600">
  <defs>
    <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="420" height="600" fill="${book.bg}" rx="8"/>
  <rect x="0" y="0" width="24" height="600" fill="url(#spine)"/>
  <rect x="34" y="34" width="352" height="532" fill="none" stroke="${book.accent}" stroke-opacity="0.45" stroke-width="1.5" rx="4"/>
  <rect x="34" y="34" width="352" height="72" fill="${book.band}" fill-opacity="0.65"/>
  <text x="48" y="76" font-family="system-ui, sans-serif" font-size="13" font-weight="600" letter-spacing="2.4" fill="${book.accent}">${escapeXml(book.category.toUpperCase())}</text>
  ${titleSvg}
  <line x1="48" y1="350" x2="140" y2="350" stroke="${book.accent}" stroke-width="2.5"/>
  <text x="48" y="388" font-family="system-ui, sans-serif" font-size="15" fill="#E5E0D8" opacity="0.9">${escapeXml(book.subtitle.slice(0, 42))}</text>
  <text x="48" y="510" font-family="Georgia, serif" font-size="20" font-style="italic" fill="${book.accent}">${escapeXml(book.author)}</text>
  <text x="48" y="544" font-family="system-ui, sans-serif" font-size="11" letter-spacing="2" fill="#CBD5E1" opacity="0.75">KITABGHAR EDITIONS</text>
</svg>`;

  fs.writeFileSync(path.join(coversDir, `${book.slug}.svg`), svg, 'utf8');
}

// Create a minimal valid sample PDF file for seeded eBook preview/download verification
const samplePdfContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 84 >> stream
BT /F1 18 Tf 72 700 Td (KitabGhar Digital Edition - Sample Preview) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000375 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
445
%%EOF
`;

fs.writeFileSync(path.join(sampleEbooksDir, 'kitabghar-sample-edition.pdf'), samplePdfContent, 'utf8');
console.log(`Generated ${books.length} editorial SVG book covers and sample PDF.`);
