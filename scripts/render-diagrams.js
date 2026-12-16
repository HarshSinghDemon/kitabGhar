import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const sourceDir = path.join(repoRoot, 'docs', 'diagrams', 'source');
const renderedDir = path.join(repoRoot, 'docs', 'diagrams', 'rendered');

fs.mkdirSync(renderedDir, { recursive: true });

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractTitle(lines, fallback) {
  const line = lines.find((l) => l.trim().startsWith('title '));
  return line ? line.trim().slice(6).trim() : fallback;
}

function wrapSvg({ width, height, title, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#5B21B6"/>
    </marker>
    <marker id="arrow-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9" fill="none" stroke="#5B21B6" stroke-width="1.5"/>
    </marker>
  </defs>
  <rect width="${width}" height="${height}" fill="#FAF8F5" rx="8"/>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" fill="none" stroke="#E6DFD3" rx="8"/>
  <text x="${width / 2}" y="34" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="700" fill="#1B1924">${esc(title)}</text>
  <line x1="36" y1="50" x2="${width - 36}" y2="50" stroke="#E6DFD3"/>
  ${body}
</svg>`;
}

function renderSequence(lines, title) {
  const participants = [];
  const pMap = new Map();
  const messages = [];

  for (const raw of lines) {
    const l = raw.trim();
    const pMatch = l.match(/^(actor|participant|database)\s+"?([^"]+)"?\s+as\s+(\w+)/i);
    if (pMatch) {
      const [, kind, label, alias] = pMatch;
      if (!pMap.has(alias)) {
        const entry = { kind: kind.toLowerCase(), label: label.replace(/\\n/g, ' '), alias };
        pMap.set(alias, entry);
        participants.push(entry);
      }
      continue;
    }
    const pSimple = l.match(/^(actor|participant|database)\s+(\w+)$/i);
    if (pSimple) {
      const [, kind, alias] = pSimple;
      if (!pMap.has(alias)) {
        const entry = { kind: kind.toLowerCase(), label: alias, alias };
        pMap.set(alias, entry);
        participants.push(entry);
      }
      continue;
    }
    const mMatch = l.match(/^(\w+)\s*(--?>|-->>|->>|->)\s*(\w+)\s*:\s*(.+)$/);
    if (mMatch) {
      const [, from, arrow, to, text] = mMatch;
      messages.push({ from, arrow, to, text: text.trim(), dashed: arrow.includes('--') });
    } else if (/^(alt|else|opt)\b/i.test(l)) {
      messages.push({ divider: l });
    }
  }

  const colW = 220;
  const width = Math.max(840, participants.length * colW + 100);
  const startY = 80;
  const rowH = 44;
  const height = Math.max(420, startY + 90 + messages.length * rowH + 60);

  const posX = new Map();
  let svg = '';

  participants.forEach((p, idx) => {
    const cx = 80 + idx * colW + colW / 2 - 30;
    posX.set(p.alias, cx);
    svg += `<rect x="${cx - 82}" y="${startY}" width="164" height="44" rx="6" fill="#EBE0FE" stroke="#6D28D9" stroke-width="1.5"/>`;
    svg += `<text x="${cx}" y="${startY + 26}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#1B1924">${esc(p.label.slice(0, 26))}</text>`;
    svg += `<line x1="${cx}" y1="${startY + 44}" x2="${cx}" y2="${height - 36}" stroke="#C4B5FD" stroke-dasharray="5,4"/>`;
  });

  messages.forEach((m, idx) => {
    const y = startY + 78 + idx * rowH;
    if (m.divider) {
      svg += `<rect x="44" y="${y - 16}" width="${width - 88}" height="24" rx="4" fill="#F2EDE6" stroke="#D8C4FD"/>`;
      svg += `<text x="56" y="${y}" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#5B21B6">${esc(m.divider)}</text>`;
      return;
    }
    const x1 = posX.get(m.from) ?? 120;
    const x2 = posX.get(m.to) ?? 340;
    if (x1 === x2) {
      svg += `<path d="M ${x1} ${y - 8} L ${x1 + 48} ${y - 8} L ${x1 + 48} ${y + 10} L ${x1 + 4} ${y + 10}" fill="none" stroke="#5B21B6" stroke-width="1.5" marker-end="url(#arrow)"/>`;
      svg += `<text x="${x1 + 54}" y="${y + 4}" font-family="system-ui, sans-serif" font-size="11" fill="#1B1924">${esc(m.text.slice(0, 46))}</text>`;
    } else {
      const dash = m.dashed ? 'stroke-dasharray="5,3"' : '';
      svg += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#5B21B6" stroke-width="1.5" ${dash} marker-end="url(#arrow)"/>`;
      const midX = (x1 + x2) / 2;
      svg += `<rect x="${midX - 105}" y="${y - 19}" width="210" height="16" fill="#FAF8F5"/>`;
      svg += `<text x="${midX}" y="${y - 7}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="#1B1924">${esc(m.text.slice(0, 44))}</text>`;
    }
  });

  return wrapSvg({ width, height, title, body: svg });
}

function renderClassOrEr(lines, title, mode) {
  const blocks = [];
  const relations = [];
  let current = null;

  for (const raw of lines) {
    const l = raw.trim();
    const startMatch = l.match(/^(class|entity)\s+"?([^"{]+)"?(?:\s+as\s+(\w+))?\s*\{$/i);
    if (startMatch) {
      const [, , label, alias] = startMatch;
      current = { id: alias || label.trim(), label: label.trim(), fields: [] };
      continue;
    }
    if (l === '}' && current) {
      blocks.push(current);
      current = null;
      continue;
    }
    if (current) {
      if (l !== '--' && l !== '') current.fields.push(l);
      continue;
    }
    const relMatch = l.match(/^(\w+)\s+([<|*o}0-9."-\[\]]+)\s+(\w+)(?:\s*:\s*(.+))?$/);
    if (relMatch) {
      relations.push({ from: relMatch[1], rel: relMatch[2], to: relMatch[3], label: relMatch[4] || '' });
    }
  }

  const cols = mode === 'er' ? 4 : 4;
  const cardW = 260;
  const gapX = 36;
  const gapY = 30;
  const width = cols * cardW + (cols + 1) * gapX;

  const positions = new Map();
  const colHeights = new Array(cols).fill(78);

  const cardsSvg = blocks
    .map((b, idx) => {
      const col = idx % cols;
      const x = gapX + col * (cardW + gapX);
      const y = colHeights[col];
      const shownFields = b.fields.slice(0, 9);
      const cardH = 38 + shownFields.length * 16 + (b.fields.length > 9 ? 16 : 8);
      colHeights[col] += cardH + gapY;
      positions.set(b.id, { x, y, w: cardW, h: cardH, cx: x + cardW / 2, cy: y + cardH / 2 });

      let inner = `<rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="6" fill="#FFFFFF" stroke="#6D28D9" stroke-width="1.4"/>`;
      inner += `<rect x="${x}" y="${y}" width="${cardW}" height="30" rx="6" fill="#EBE0FE"/>`;
      inner += `<text x="${x + cardW / 2}" y="${y + 20}" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="700" fill="#1B1924">${esc(b.label)}</text>`;
      shownFields.forEach((f, fi) => {
        inner += `<text x="${x + 10}" y="${y + 46 + fi * 16}" font-family="monospace" font-size="10.5" fill="#3B364A">${esc(f.slice(0, 34))}</text>`;
      });
      if (b.fields.length > 9) {
        inner += `<text x="${x + 10}" y="${y + 46 + 9 * 16}" font-family="system-ui, sans-serif" font-size="10" fill="#6D28D9">+${b.fields.length - 9} more</text>`;
      }
      return inner;
    })
    .join('\n');

  const height = Math.max(520, ...colHeights) + 30;
  const linesSvg = relations
    .map((r) => {
      const a = positions.get(r.from);
      const b = positions.get(r.to);
      if (!a || !b) return '';
      return `<line x1="${a.cx}" y1="${a.cy}" x2="${b.cx}" y2="${b.cy}" stroke="#C4B5FD" stroke-width="1.2" opacity="0.75"/>`;
    })
    .join('\n');

  return wrapSvg({ width, height, title, body: `${linesSvg}\n${cardsSvg}` });
}

function renderContextDiagram(lines, title) {
  const nodes = new Map();
  const flows = [];

  for (const raw of lines) {
    const l = raw.trim();
    const match = l.match(/^(actor|rectangle)\s+"([^"]+)"\s+as\s+(\w+)/i);
    if (match) {
      nodes.set(match[3], { id: match[3], label: match[2].replace(/\\n/g, ' '), kind: match[1].toLowerCase() });
      continue;
    }
    const flowMatch = l.match(/^(\w+)\s*-->\s*(\w+)\s*:\s*(.+)$/);
    if (flowMatch) {
      flows.push({ from: flowMatch[1], to: flowMatch[2], label: flowMatch[3].trim() });
    }
  }

  const leftIds = ['Customer', 'Author', 'Publisher', 'Admin', 'Librarian', 'Member'];
  const rightIds = ['PaymentSvc', 'EmailSvc', 'ExtLib'];
  const width = 1140;
  const height = 680;
  const sysX = 430;
  const sysY = 230;
  const sysW = 280;
  const sysH = 140;

  let svg = `<rect x="${sysX}" y="${sysY}" width="${sysW}" height="${sysH}" rx="14" fill="#EBE0FE" stroke="#5B21B6" stroke-width="2"/>`;
  svg += `<text x="${sysX + sysW / 2}" y="${sysY + 58}" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="700" fill="#1B1924">KitabGhar</text>`;
  svg += `<text x="${sysX + sysW / 2}" y="${sysY + 82}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#4C1D95">Digital eBook &amp; Institutional</text>`;
  svg += `<text x="${sysX + sysW / 2}" y="${sysY + 100}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#4C1D95">Library Management System</text>`;

  const pos = new Map();
  pos.set('System', { left: sysX, right: sysX + sysW, cy: sysY + sysH / 2 });

  leftIds.forEach((id, idx) => {
    const n = nodes.get(id);
    if (!n) return;
    const y = 84 + idx * 94;
    svg += `<rect x="44" y="${y}" width="170" height="44" rx="8" fill="#FFFFFF" stroke="#6D28D9" stroke-width="1.4"/>`;
    svg += `<text x="129" y="${y + 26}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12.5" font-weight="600" fill="#1B1924">${esc(n.label)}</text>`;
    pos.set(id, { side: 'left', edgeX: 214, cy: y + 22 });
  });

  rightIds.forEach((id, idx) => {
    const n = nodes.get(id);
    if (!n) return;
    const y = 140 + idx * 140;
    svg += `<rect x="916" y="${y}" width="180" height="50" rx="8" fill="#FFFFFF" stroke="#6D28D9" stroke-width="1.4"/>`;
    svg += `<text x="1006" y="${y + 29}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#1B1924">${esc(n.label)}</text>`;
    pos.set(id, { side: 'right', edgeX: 916, cy: y + 25 });
  });

  flows.forEach((f, idx) => {
    const isFromSystem = f.from === 'System';
    const extId = isFromSystem ? f.to : f.from;
    const ext = pos.get(extId);
    if (!ext) return;
    const yOffset = isFromSystem ? 7 : -7;
    const targetSysX = ext.side === 'left' ? sysX : sysX + sysW;
    const x1 = isFromSystem ? targetSysX : ext.edgeX;
    const x2 = isFromSystem ? ext.edgeX : targetSysX;
    const y1 = (isFromSystem ? sysY + sysH / 2 : ext.cy) + yOffset;
    const y2 = (isFromSystem ? ext.cy : sysY + sysH / 2) + yOffset;
    svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7C3AED" stroke-width="1.2" opacity="0.7" marker-end="url(#arrow)"/>`;
    if (idx % 2 === 0) {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 - 4;
      svg += `<text x="${mx}" y="${my}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" fill="#4C1D95">${esc(f.label.slice(0, 32))}</text>`;
    }
  });

  return wrapSvg({ width, height, title, body: svg });
}

function renderUseCaseOrContext(lines, title) {
  const actors = [];
  const cases = [];
  const edges = [];

  for (const raw of lines) {
    const l = raw.trim();
    const aMatch = l.match(/^(actor|rectangle)\s+"([^"]+)"\s+as\s+(\w+)/i);
    if (aMatch) {
      actors.push({ id: aMatch[3], label: aMatch[2].replace(/\\n/g, ' '), kind: aMatch[1].toLowerCase() });
      continue;
    }
    const uMatch = l.match(/^usecase\s+"([^"]+)"\s+as\s+(\w+)/i);
    if (uMatch) {
      cases.push({ id: uMatch[2], label: uMatch[1] });
      continue;
    }
    const eMatch = l.match(/^(\w+)\s*-->\s*(\w+)(?:\s*:\s*(.+))?$/);
    if (eMatch) {
      edges.push({ from: eMatch[1], to: eMatch[2], label: eMatch[3] || '' });
    }
  }

  const width = 1080;
  const leftNodes = actors;
  const rightNodes = cases.length > 0 ? cases : [{ id: 'System', label: 'KitabGhar Central System' }];
  const height = Math.max(520, Math.max(leftNodes.length * 64, rightNodes.length * 42) + 120);

  const pos = new Map();
  let svg = '';

  if (cases.length > 0) {
    svg += `<rect x="430" y="66" width="590" height="${height - 100}" rx="12" fill="#FFFFFF" stroke="#6D28D9" stroke-width="1.6"/>`;
  }

  leftNodes.forEach((n, idx) => {
    const y = 84 + idx * ((height - 130) / Math.max(1, leftNodes.length));
    const x = 140;
    pos.set(n.id, { x: x + 90, y: y + 18 });
    svg += `<rect x="${x - 90}" y="${y}" width="180" height="36" rx="18" fill="#EBE0FE" stroke="#5B21B6" stroke-width="1.4"/>`;
    svg += `<text x="${x}" y="${y + 22}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#1B1924">${esc(n.label)}</text>`;
  });

  rightNodes.forEach((n, idx) => {
    const y = 86 + idx * ((height - 140) / Math.max(1, rightNodes.length));
    const x = 720;
    pos.set(n.id, { x: x - 160, y: y + 16 });
    svg += `<ellipse cx="${x}" cy="${y + 16}" rx="160" ry="18" fill="#FAF8F5" stroke="#6D28D9" stroke-width="1.2"/>`;
    svg += `<text x="${x}" y="${y + 20}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" fill="#1B1924">${esc(n.label)}</text>`;
  });

  edges.forEach((e) => {
    const p1 = pos.get(e.from);
    const p2 = pos.get(e.to);
    if (!p1 || !p2) return;
    svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#7C3AED" stroke-width="1.1" opacity="0.6" marker-end="url(#arrow)"/>`;
  });

  return wrapSvg({ width, height, title, body: svg });
}

function renderActivity(lines, title) {
  const steps = [];
  for (const raw of lines) {
    const l = raw.trim();
    const act = l.match(/^:([^;]+);$/);
    if (act) steps.push({ type: 'action', label: act[1] });
    else if (/^(if|elseif)\s*\((.+)\)/i.test(l)) steps.push({ type: 'decision', label: l });
  }

  const width = 760;
  const stepH = 56;
  const height = Math.max(420, 120 + steps.length * stepH);
  let svg = `<circle cx="${width / 2}" cy="80" r="10" fill="#5B21B6"/>`;

  steps.forEach((s, idx) => {
    const y = 112 + idx * stepH;
    svg += `<line x1="${width / 2}" y1="${y - 20}" x2="${width / 2}" y2="${y}" stroke="#5B21B6" stroke-width="1.4" marker-end="url(#arrow)"/>`;
    if (s.type === 'decision') {
      svg += `<rect x="${width / 2 - 180}" y="${y}" width="360" height="32" rx="16" fill="#EBE0FE" stroke="#6D28D9"/>`;
      svg += `<text x="${width / 2}" y="${y + 20}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="600" fill="#4C1D95">${esc(s.label)}</text>`;
    } else {
      svg += `<rect x="${width / 2 - 210}" y="${y}" width="420" height="34" rx="8" fill="#FFFFFF" stroke="#6D28D9" stroke-width="1.4"/>`;
      svg += `<text x="${width / 2}" y="${y + 21}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" fill="#1B1924">${esc(s.label)}</text>`;
    }
  });

  const endY = 112 + steps.length * stepH + 16;
  svg += `<circle cx="${width / 2}" cy="${endY}" r="11" fill="none" stroke="#5B21B6" stroke-width="2"/>`;
  svg += `<circle cx="${width / 2}" cy="${endY}" r="6" fill="#5B21B6"/>`;

  return wrapSvg({ width, height, title, body: svg });
}

const files = fs.readdirSync(sourceDir).filter((f) => f.endsWith('.puml'));

for (const file of files) {
  const raw = fs.readFileSync(path.join(sourceDir, file), 'utf8');
  const lines = raw.split(/\r?\n/);
  const title = extractTitle(lines, file.replace('.puml', ''));

  let svg;
  if (file.startsWith('seq-')) {
    svg = renderSequence(lines, title);
  } else if (file.includes('class')) {
    svg = renderClassOrEr(lines, title, 'class');
  } else if (file.includes('er-')) {
    svg = renderClassOrEr(lines, title, 'er');
  } else if (file.includes('activity')) {
    svg = renderActivity(lines, title);
  } else if (file.includes('context-level')) {
    svg = renderContextDiagram(lines, title);
  } else {
    svg = renderUseCaseOrContext(lines, title);
  }

  const outFile = file.replace(/\.puml$/, '.svg');
  fs.writeFileSync(path.join(renderedDir, outFile), svg, 'utf8');
  console.log(`Rendered ${outFile}`);
}
