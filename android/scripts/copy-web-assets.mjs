import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const androidRoot = path.resolve(here, '..');
const repoRoot = path.resolve(androidRoot, '..');
const webDir = path.join(androidRoot, 'www');
const allowed = new Set([
  '.html', '.js', '.mjs', '.cjs', '.css', '.png', '.jpg', '.jpeg',
  '.webp', '.gif', '.m3u', '.m3u8', '.webmanifest', '.json', '.txt',
  '.svg', '.woff', '.woff2', '.ttf', '.otf', '.webp', '.xml', '.wasm'
]);
const excludedDirs = new Set([
  '.git', '.github', 'android', 'node_modules', 'dist', 'coverage',
  'docs', 'tests', 'test', 'scripts'
]);
let copied = 0;

fs.rmSync(webDir, { recursive: true, force: true });
fs.mkdirSync(webDir, { recursive: true });

function copyTree(sourceDir, targetDir) {
  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) continue;
    const source = path.join(sourceDir, entry.name);
    const target = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      if (excludedDirs.has(entry.name)) continue;
      copyTree(source, target);
      continue;
    }

    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!allowed.has(ext)) continue;
    fs.mkdirSync(targetDir, { recursive: true });
    fs.copyFileSync(source, target);
    copied += 1;
  }
}

copyTree(repoRoot, webDir);

for (const required of [
  'index.html',
  'manifest.webmanifest',
  'service-worker.js',
  'icon-sharaf-192.png',
  'icon-sharaf-512.png'
]) {
  if (!fs.existsSync(path.join(webDir, required))) {
    throw new Error('Required web asset is missing from Android bundle: ' + required);
  }
}

console.log('Prepared ' + copied + ' web assets (including nested asset folders) for Capacitor.');
