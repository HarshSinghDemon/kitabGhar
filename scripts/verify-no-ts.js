import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

const PROHIBITED_EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts', '.d.ts'];
const PROHIBITED_FILENAMES = new Set(['tsconfig.json']);
const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build']);

const violations = [];

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(repoRoot, fullPath);

    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        walk(fullPath);
      }
      continue;
    }

    if (PROHIBITED_FILENAMES.has(entry.name)) {
      violations.push(`Prohibited file: ${relPath}`);
      continue;
    }

    const lower = entry.name.toLowerCase();
    for (const ext of PROHIBITED_EXTENSIONS) {
      if (lower.endsWith(ext)) {
        violations.push(`Prohibited extension (${ext}): ${relPath}`);
        break;
      }
    }

    if (entry.name === 'package.json') {
      try {
        const pkg = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        const allDeps = {
          ...(pkg.dependencies || {}),
          ...(pkg.devDependencies || {}),
          ...(pkg.peerDependencies || {}),
          ...(pkg.optionalDependencies || {}),
        };
        for (const depName of Object.keys(allDeps)) {
          if (depName === 'typescript' || depName.startsWith('@types/')) {
            violations.push(`Prohibited dependency "${depName}" in ${relPath}`);
          }
        }
      } catch (err) {
        violations.push(`Failed to parse ${relPath}: ${err.message}`);
      }
    }
  }
}

walk(repoRoot);

if (violations.length > 0) {
  console.error('FAIL: Prohibited TypeScript artifacts found:');
  for (const v of violations) {
    console.error(`  - ${v}`);
  }
  process.exit(1);
}

console.log('PASS: Zero TypeScript files, configs, or dependencies found.');
