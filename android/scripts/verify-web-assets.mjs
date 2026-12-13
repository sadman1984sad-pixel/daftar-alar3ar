import fs from 'node:fs';
import path from 'node:path';

const webDir = path.resolve('www');
const htmlPath = path.join(webDir, 'index.html');
if (!fs.existsSync(htmlPath)) throw new Error('Run npm run prepare:web first.');

const missing = new Set();
const html = fs.readFileSync(htmlPath, 'utf8');
const localRefs = new Set();

function isExternal(value) {
  return /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|data:|mailto:|tel:)/i.test(value);
}

function addRef(value, fromFile) {
  const clean = value.split(/[?#]/, 1)[0].trim();
  if (!clean || isExternal(clean) || clean.includes('${')) return;
  const resolved = clean.startsWith('/')
    ? path.join(webDir, clean.replace(/^\/+/, ''))
    : path.resolve(path.dirname(fromFile), clean);
  localRefs.add(path.relative(webDir, resolved));
  if (!fs.existsSync(resolved)) missing.add(path.relative(webDir, resolved));
}

// Inspect actual HTML markup only. Inline scripts may contain JavaScript
// template strings that resemble src/href attributes but are not static assets.
const markupOnly = html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
for (const match of markupOnly.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
  addRef(match[1], htmlPath);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && full.endsWith('.css')) {
      const css = fs.readFileSync(full, 'utf8');
      for (const match of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
        addRef(match[1], full);
      }
    }
  }
}
walk(webDir);

if (missing.size) {
  throw new Error('Missing local web assets: ' + [...missing].join(', '));
}
if (!html.includes('DaftarAlAsaarDB')) {
  throw new Error('The expected local IndexedDB is not referenced by the app.');
}
console.log('Verified ' + localRefs.size + ' local HTML/CSS asset references in Android web bundle.');
