import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const androidRoot = path.resolve(here, '..');
const repoRoot = path.resolve(androidRoot, '..');
const webDir = path.join(androidRoot, 'www');
const allowed = new Set(['.html','.js','.css','.png','.jpg','.jpeg','.webp','.gif','.m3u','.webmanifest','.json','.txt','.svg','.woff','.woff2','.ttf']);
const excluded = new Set(['.git','.github','android','docs','scripts','node_modules','dist']);
const copied = [];

fs.rmSync(webDir, { recursive: true, force: true });
fs.mkdirSync(webDir, { recursive: true });

for (const entry of fs.readdirSync(repoRoot, { withFileTypes: true })) {
  if (entry.isDirectory() || excluded.has(entry.name)) continue;
  const ext = path.extname(entry.name).toLowerCase();
  if (!allowed.has(ext)) continue;
  fs.copyFileSync(path.join(repoRoot, entry.name), path.join(webDir, entry.name));
  copied.push(entry.name);
}

for (const required of ['index.html','manifest.webmanifest','service-worker.js','icon-sharaf-192.png','icon-sharaf-512.png']) {
  if (!fs.existsSync(path.join(webDir, required))) {
    throw new Error('Required web asset is missing from Android bundle: ' + required);
  }
}

console.log('Prepared ' + copied.length + ' root web assets for Capacitor.');
