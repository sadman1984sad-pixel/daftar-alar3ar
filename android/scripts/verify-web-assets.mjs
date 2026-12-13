import fs from 'node:fs';
import path from 'node:path';

const webDir = path.resolve('www');
const htmlPath = path.join(webDir, 'index.html');
if (!fs.existsSync(htmlPath)) throw new Error('Run npm run prepare:web first.');
const html = fs.readFileSync(htmlPath, 'utf8');
const refs = new Set();
for (const match of html.matchAll(/(?:src|href)\s*=\s*["']\.\/([^"'?#]+)["']/g)) refs.add(match[1]);
const missing = [...refs].filter(ref => !fs.existsSync(path.join(webDir, ref)));
if (missing.length) throw new Error('Missing local assets: ' + missing.join(', '));
if (!html.includes('DaftarAlAsaarDB')) throw new Error('The expected local IndexedDB is not referenced by the app.');
console.log('Verified ' + refs.size + ' local references in Android web bundle.');
