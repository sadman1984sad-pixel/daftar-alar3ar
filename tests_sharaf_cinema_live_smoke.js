'use strict';
const assert = require('node:assert/strict');

const timeout = 20000;
const jsonHeaders = { Accept: 'application/json', Origin: 'https://sadman1984sad-pixel.github.io' };
const licensePattern = /creativecommons\.org\/(licenses\/(by|by-sa)\/(2\.0|2\.5|3\.0|4\.0)|publicdomain\/(mark|zero)\/1\.0)/i;

async function get(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error('HTTP ' + response.status + ' for ' + url);
  return response;
}
function hasCors(response) {
  const value = response.headers.get('access-control-allow-origin');
  return value === '*' || value === 'https://sadman1984sad-pixel.github.io';
}
function encodeArchivePath(id, name) {
  return 'https://archive.org/download/' + encodeURIComponent(id) + '/' +
    String(name).split('/').map(encodeURIComponent).join('/');
}

(async () => {
  const catalogUrl = 'https://v3-cinemeta.strem.io/catalog/movie/top.json';
  const catalogResponse = await get(catalogUrl, { headers: jsonHeaders });
  assert.ok(hasCors(catalogResponse), 'Cinemeta catalog must allow browser CORS');
  const catalog = await catalogResponse.json();
  assert.ok(Array.isArray(catalog.metas) && catalog.metas.length > 0, 'Cinemeta must return movie metadata');
  const first = catalog.metas[0];
  assert.ok(first.imdb_id && first.poster, 'Movie metadata must include an id and poster');
  const detailResponse = await get('https://v3-cinemeta.strem.io/meta/movie/' + encodeURIComponent(first.imdb_id) + '.json', { headers: jsonHeaders });
  assert.ok(hasCors(detailResponse), 'Cinemeta details must allow browser CORS');
  const detail = await detailResponse.json();
  assert.ok(detail.meta && detail.meta.name, 'Cinemeta must return film details');

  const queries = [
    'mediatype:movies AND collection:(feature_films OR prelinger OR moviesandfilms) AND (licenseurl:http*publicdomain* OR licenseurl:http*by/4.0* OR licenseurl:http*by-sa/4.0* OR licenseurl:http*by/3.0* OR licenseurl:http*by-sa/3.0*)',
    'mediatype:movies AND collection:prelinger AND (licenseurl:http*publicdomain* OR licenseurl:http*by/4.0* OR licenseurl:http*by-sa/4.0* OR licenseurl:http*by/3.0* OR licenseurl:http*by-sa/3.0*)',
    'mediatype:movies AND collection:feature_films AND (licenseurl:http*publicdomain* OR licenseurl:http*by/4.0* OR licenseurl:http*by-sa/4.0* OR licenseurl:http*by/3.0* OR licenseurl:http*by-sa/3.0*)',
    'mediatype:movies AND licenseurl:http*publicdomain*',
    'mediatype:movies AND (licenseurl:http*by/4.0* OR licenseurl:http*by-sa/4.0* OR licenseurl:http*by/3.0* OR licenseurl:http*by-sa/3.0*)'
  ];
  let docs = [];
  for (const q of queries) {
    const params = new URLSearchParams({ q, rows: '24', page: '1', output: 'json' });
    ['identifier', 'title', 'year', 'licenseurl', 'downloads'].forEach(field => params.append('fl[]', field));
    const searchResponse = await get('https://archive.org/advancedsearch.php?' + params.toString(), { headers: jsonHeaders });
    assert.ok(hasCors(searchResponse), 'Archive.org search must allow browser CORS');
    const search = await searchResponse.json();
    docs = search.response?.docs || [];
    console.log('Archive query returned', search.response?.numFound || 0, 'records');
    if (docs.length) break;
  }
  assert.ok(docs.length > 0, 'Archive.org must return candidate films from at least one supported query');

  const playable = [];
  let cursor = 0;
  const workers = Array.from({ length: 5 }, async () => {
    while (cursor < docs.length) {
      const doc = docs[cursor++];
      if (!doc.identifier) continue;
      try {
        const metadataResponse = await get('https://archive.org/metadata/' + encodeURIComponent(doc.identifier), { headers: jsonHeaders });
        if (!hasCors(metadataResponse)) continue;
        const metadata = await metadataResponse.json();
        const license = metadata.metadata?.licenseurl || doc.licenseurl || '';
        if (!licensePattern.test(license)) continue;
        const file = (metadata.files || []).find(f => !f.private && Number(f.size) > 0 && /\\.(mp4|webm|ogv)$/i.test(f.name || ''));
        if (!file) continue;
        const streamUrl = encodeArchivePath(doc.identifier, file.name);
        const streamResponse = await fetch(streamUrl, {
          headers: { Range: 'bytes=0-2047', Origin: 'https://sadman1984sad-pixel.github.io' },
          redirect: 'follow',
          signal: AbortSignal.timeout(timeout)
        });
        if (!(streamResponse.ok || streamResponse.status === 206)) continue;
        const bytes = await streamResponse.arrayBuffer();
        if (bytes.byteLength < 128) continue;
        playable.push({ id: doc.identifier, title: metadata.metadata?.title || doc.title, file: file.name, status: streamResponse.status, bytes: bytes.byteLength, contentType: streamResponse.headers.get('content-type') });
      } catch {}
    }
  });
  await Promise.all(workers);
  assert.ok(playable.length > 0, 'At least one openly licensed Archive.org film must provide a reachable video file');
  console.log('CINEMA LIVE SMOKE PASSED');
  console.log(JSON.stringify({ catalogMovies: catalog.metas.length, details: detail.meta.name, licensedPlayableCount: playable.length, samples: playable.slice(0,5) }));
})().catch(error => {
  console.error('CINEMA LIVE SMOKE FAILED:', error.message);
  process.exitCode = 1;
});
