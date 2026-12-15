'use strict';
const assert = require('node:assert/strict');

const timeout = 25000;
const origin = 'https://sadman1984sad-pixel.github.io';
const licensePattern = /creativecommons\.org\/(licenses\/(by|by-sa)\/(2\.0|2\.5|3\.0|4\.0)|publicdomain\/(mark|zero)\/1\.0)/i;
const excludedTitle = /\b(episode|episodio|gameplay|walkthrough|tournament|match|stream|highlights|trailer|teaser|clip|shorts|news|broadcast|conference|lecture|tutorial|review|reaction|podcast|radio|sermon|worship|concert|music video|nudist|naked|grindhouse|exploitation|erotic|pornographic|porn|xxx|sexploitation|double feature|public domain movies)\b/i;

async function get(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error('HTTP ' + response.status + ' for ' + url);
  return response;
}
function hasCors(response) {
  const value = response.headers.get('access-control-allow-origin');
  return value === '*' || value === origin;
}
function durationSeconds(value) {
  if (value == null || value === '') return 0;
  if (typeof value === 'number') return value;
  const raw = String(value).trim();
  if (/^\d+(?:\.\d+)?$/.test(raw)) return Number(raw);
  const parts = raw.split(':').map(Number);
  if (parts.some(n => !Number.isFinite(n))) return 0;
  return parts.reduce((total, n) => total * 60 + n, 0);
}
function encodeArchivePath(id, name) {
  return 'https://archive.org/download/' + encodeURIComponent(id) + '/' +
    String(name).split('/').map(encodeURIComponent).join('/');
}
function isFeatureFilm(metadata, files, license) {
  const mediatype = Array.isArray(metadata.mediatype) ? metadata.mediatype : [metadata.mediatype || ''];
  if (!mediatype.some(x => String(x).toLowerCase() === 'movies')) return false;
  if (!licensePattern.test(license || '')) return false;
  if (excludedTitle.test(String(metadata.title || ''))) return false;
  return files.some(f => !f.private && Number(f.size) >= 20000000 &&
    durationSeconds(f.length || metadata.runtime || metadata.duration) >= 2100 &&
    /\.(mp4|webm|ogv)$/i.test(f.name || ''));
}

(async () => {
  const catalogResponse = await get('https://v3-cinemeta.strem.io/catalog/movie/top.json', {
    headers: { Accept: 'application/json', Origin: origin }
  });
  assert.ok(hasCors(catalogResponse), 'Cinemeta catalog must allow browser CORS');
  const catalog = await catalogResponse.json();
  assert.ok(Array.isArray(catalog.metas) && catalog.metas.length > 0, 'Cinemeta must return movie metadata');
  const first = catalog.metas[0];
  const detailResponse = await get('https://v3-cinemeta.strem.io/meta/movie/' + encodeURIComponent(first.imdb_id) + '.json', {
    headers: { Accept: 'application/json', Origin: origin }
  });
  assert.ok(hasCors(detailResponse), 'Cinemeta details must allow browser CORS');
  const detail = await detailResponse.json();
  assert.ok(detail.meta && detail.meta.name, 'Cinemeta must return movie details');

  const queries = ['collection:feature_films AND mediatype:movies', 'mediatype:movies AND licenseurl:*creativecommons.org*'];
  const searches = await Promise.all(queries.map(async q => {
    const params = new URLSearchParams({ q, rows: '100', page: '1', output: 'json', 'sort[]': 'downloads desc' });
    ['identifier', 'title', 'year', 'licenseurl', 'downloads'].forEach(field => params.append('fl[]', field));
    const response = await get('https://archive.org/advancedsearch.php?' + params.toString(), {
      headers: { Accept: 'application/json', Origin: origin }
    });
    assert.ok(hasCors(response), 'Archive.org search must allow browser CORS');
    return response.json();
  }));
  const docs = [...new Map(searches.flatMap(search => search.response?.docs || []).filter(doc => doc.identifier).map(doc => [doc.identifier, doc])).values()];
  assert.ok(docs.length > 0, 'Combined licensed movie searches must return candidates');

  const accepted = [];
  let cursor = 0;
  const workers = Array.from({ length: 8 }, async () => {
    while (cursor < docs.length && accepted.length < 8) {
      const doc = docs[cursor++];
      if (!doc.identifier) continue;
      try {
        const response = await get('https://archive.org/metadata/' + encodeURIComponent(doc.identifier), {
          headers: { Accept: 'application/json', Origin: origin }
        });
        if (!hasCors(response)) continue;
        const metadata = await response.json();
        const license = metadata.metadata?.licenseurl || doc.licenseurl || '';
        if (!isFeatureFilm(metadata.metadata || {}, metadata.files || [], license)) continue;
        const file = (metadata.files || []).find(f => !f.private && Number(f.size) >= 20000000 &&
          durationSeconds(f.length || metadata.metadata?.runtime || metadata.metadata?.duration) >= 2100 &&
          /\.(mp4|webm|ogv)$/i.test(f.name || ''));
        if (!file) continue;
        const streamResponse = await fetch(encodeArchivePath(doc.identifier, file.name), {
          headers: { Range: 'bytes=0-2047', Origin: origin },
          redirect: 'follow',
          signal: AbortSignal.timeout(timeout)
        });
        if (!(streamResponse.ok || streamResponse.status === 206)) continue;
        const bytes = await streamResponse.arrayBuffer();
        if (bytes.byteLength < 128) continue;
        accepted.push({
          id: doc.identifier,
          title: metadata.metadata?.title || doc.title,
          durationSeconds: durationSeconds(file.length || metadata.metadata?.runtime || metadata.metadata?.duration),
          size: Number(file.size),
          license,
          collection: metadata.metadata?.collection,
          status: streamResponse.status,
          bytes: bytes.byteLength,
          contentType: streamResponse.headers.get('content-type')
        });
      } catch {}
    }
  });
  await Promise.all(workers);
  assert.ok(accepted.length >= 3, 'At least three licensed full-length feature films must have reachable video files; found ' + accepted.length);
  console.log('CINEMA QUALITY GATE PASSED');
  console.log(JSON.stringify({
    catalogMovies: catalog.metas.length,
    metadataExample: detail.meta.name,
    licensedMovieCandidates: searches.reduce((sum, search) => sum + (search.response?.numFound || 0), 0),
    verifiedFullFeatureFilms: accepted.length,
    samples: accepted.slice(0, 5)
  }));
})().catch(error => {
  console.error('CINEMA QUALITY GATE FAILED:', error.message);
  process.exitCode = 1;
});
