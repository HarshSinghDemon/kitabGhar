import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ApiError from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const docsRoot = path.resolve(__dirname, '..', '..', '..', 'docs');

const ALLOWED_EXTENSIONS = new Set(['.md', '.puml', '.svg', '.drawio']);

function classifyCategory(relPath) {
  const normalized = relPath.replace(/\\/g, '/');
  if (normalized.startsWith('architecture/')) {
    return normalized.includes('future-development') ? 'Future Development' : 'Architecture & SRS';
  }
  if (normalized.startsWith('diagrams/rendered/')) return 'Diagrams (SVG)';
  if (normalized.startsWith('diagrams/source/')) return 'Diagrams (Source)';
  if (normalized.startsWith('diagrams/')) return 'Diagrams (SVG)';
  if (normalized.startsWith('testing/')) return 'Testing';
  if (normalized.startsWith('scm/')) return 'SCM';
  if (normalized.startsWith('risk-management/')) return 'Risk Management';
  return 'Master Index';
}

export function listProjectDocuments() {
  const items = [];

  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'reference') {
          walk(full);
        }
        continue;
      }
      const ext = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(ext)) continue;

      const relPath = path.relative(docsRoot, full).replace(/\\/g, '/');
      const stat = fs.statSync(full);
      items.push({
        path: relPath,
        name: entry.name,
        extension: ext.slice(1),
        category: classifyCategory(relPath),
        sizeBytes: stat.size,
        updatedAt: stat.mtime.toISOString(),
      });
    }
  }

  walk(docsRoot);
  return items.sort((a, b) => a.path.localeCompare(b.path));
}

export function readProjectDocument(relativePath) {
  if (!relativePath || typeof relativePath !== 'string') {
    throw ApiError.badRequest('Document path is required');
  }

  const normalized = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const resolved = path.resolve(docsRoot, normalized);

  if (!resolved.startsWith(docsRoot + path.sep) && resolved !== docsRoot) {
    throw ApiError.forbidden('Invalid document path');
  }

  const ext = path.extname(resolved).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext) || !fs.existsSync(resolved)) {
    throw ApiError.notFound('Document not found');
  }

  const content = fs.readFileSync(resolved, 'utf8');
  return {
    path: normalized,
    name: path.basename(resolved),
    extension: ext.slice(1),
    category: classifyCategory(normalized),
    content,
  };
}
