import {readFile} from 'node:fs/promises';
const p=JSON.parse(await readFile('cinema/catalog.json','utf8'));
if(p.schema!==1||!Array.isArray(p.movies)||!p.movies.length)throw Error('catalog missing or empty');
const seen=new Set();
for(const m of p.movies){if(!m.title||/\b(nudist|porn|xxx|erotic|exploitation|grindhouse|double feature|featurette|bonus feature|behind the scenes|video quality upgrade|instructional|educational film)\b/i.test(m.title)||!m.archiveIdentifier||!m.licenseVerified||!m.playable||!m.archiveVariants?.length)throw Error('unverified record: '+(m.title||m.id));if(seen.has(m.archiveIdentifier))throw Error('duplicate '+m.archiveIdentifier);seen.add(m.archiveIdentifier);if(!/creativecommons\.org\/(licenses\/(by|by-sa)\/(2\.0|2\.5|3\.0|4\.0)|publicdomain\/(mark|zero)\/1\.0)/i.test(m.licenseurl))throw Error('license gate failed: '+m.title);for(const v of m.archiveVariants){if(!/^https:\/\/archive\.org\/download\//.test(v.url))throw Error('unexpected playback host: '+m.title);if(!/\.mp4$/i.test(v.url)||!/h[\s.-]*264/i.test(v.type||''))throw Error('non-H.264 MP4 source: '+m.title)}}
console.log('catalog integrity passed:',p.movies.length,'verified playable films');
