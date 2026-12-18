// Multi-source M3U VOD discovery. Only item-level permissive rights evidence is admitted.
import {mkdir,writeFile} from 'node:fs/promises';
const FEEDS=[
{id:'OnlineM3U movies',url:'https://raw.githubusercontent.com/OnlineM3U/publicdomainm3u/main/movies.m3u',kind:'movie',limit:120},
{id:'OnlineM3U series',url:'https://raw.githubusercontent.com/OnlineM3U/publicdomainm3u/main/series.m3u',kind:'series',limit:80},
{id:'Legal Free IPTV mirror movies',url:'https://biskyt.github.io/legalFreeIPTVplaylist/movies.m3u',kind:'movie',limit:140},
{id:'Legal Free IPTV origin movies',url:'https://theitguyglobal.github.io/legalFreeIPTVplaylist/movies.m3u',kind:'movie',limit:120},
{id:'IPTV Nexus movies',url:'https://dearbulut.github.io/iptv/playlists/vod/movies.m3u',kind:'movie',limit:120},
{id:'IPTV Nexus series',url:'https://dearbulut.github.io/iptv/playlists/vod/series.m3u',kind:'series',limit:100},
{id:'Nexonic open VOD movies',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/vod/movies.m3u',kind:'movie',limit:160},
{id:'Nexonic open VOD series',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/vod/series.m3u',kind:'series',limit:100},
{id:'Nexonic open media all',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/media/all.m3u',kind:'movie',limit:140},
{id:'Nexonic open media films',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/media/films.m3u',kind:'movie',limit:80},
{id:'Nexonic open media documentaries',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/media/documentary.m3u',kind:'movie',limit:80},
{id:'Nexonic open media animation',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/media/animation.m3u',kind:'movie',limit:60},
{id:'Nexonic open media history',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/media/history.m3u',kind:'movie',limit:60},
{id:'Nexonic open media science',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/media/science.m3u',kind:'movie',limit:60},
{id:'Nexonic open media silent films',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/media/silent.m3u',kind:'movie',limit:60}
];
async function get(url,headers={}){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{return await fetch(url,{headers,signal:c.signal,redirect:'follow'})}finally{clearTimeout(t)}}
function genreTags(group,title){
 const s=(String(group||'')+' '+String(title||'')).toLowerCase();
 const rules=[
  ['أكشن',/\baction\b|action-adventure|أكشن|حركة/],
  ['إثارة',/\bthriller\b|suspense|إثارة|تشويق/],
  ['رعب',/\bhorror\b|scary|رعب/],
  ['مغامرة',/\badventure\b|مغامرة/],
  ['جريمة',/\bcrime\b|gangster|detective|جريمة/],
  ['خيال علمي',/sci[ -]?fi|science fiction|fantasy|خيال علمي|فانتازيا/],
  ['غموض',/\bmystery\b|noir|غموض|بوليسي/],
  ['دراما',/\bdrama\b|دراما/],
  ['كوميديا',/\bcomedy\b|كوميدي|كوميديا/],
  ['رومانسية',/\bromance\b|romantic|رومانسي/],
  ['عائلي',/\bfamily\b|عائلي/],
  ['أطفال',/\bkids\b|children|أطفال|طفل/],
  ['رسوم متحركة',/animation|animated|cartoon|anime|أنمي|كرتون|رسوم/],
  ['وثائقي',/documentary|وثائقي/],
  ['علمي',/\bscience\b|space|astronomy|علمي|فضاء/],
  ['تاريخي',/history|historical|biography|تاريخي|سيرة/],
  ['حربي',/\bwar\b|military|حربي|حرب/],
  ['كلاسيكي',/classic|silent|film noir|كلاسيكي|صامت/]
 ];
 const found=rules.filter(([,rx])=>rx.test(s)).map(([name])=>name);
 return found.length?found:['غير مصنف'];
}
function parse(text,feed){const out=[];let meta=null;for(const raw of text.replace(/^\uFEFF/,'').split(/\r?\n/)){const line=raw.trim();if(line.startsWith('#EXTINF')){let comma=-1,quoted=false;for(let i=8;i<line.length;i++){if(line[i]==='"')quoted=!quoted;else if(line[i]===','&&!quoted)comma=i}const attrs=line.slice(8,comma<0?undefined:comma);const attr=k=>attrs.match(new RegExp('(?:^|\\s)'+k+'="([^"]*)"','i'))?.[1]||'';meta={title:comma<0?'':line.slice(comma+1).trim(),logo:attr('tvg-logo'),group:attr('group-title'),type:attr('x-type')||attr('tvg-type')||feed.kind,year:attr('x-year')||attr('year'),sourcePage:attr('x-source')};continue}if(!line||line.startsWith('#')||!meta)continue;try{const u=new URL(line);if(u.protocol==='https:'&&['archive.org','upload.wikimedia.org'].includes(u.hostname))out.push({...meta,url:u.href,feed:feed.id,genres:genreTags(meta.group,meta.title),kind:/series|episode/i.test(meta.type+' '+meta.group)?'series':'movie'})}catch{}meta=null}return out}
function permittedLicense(s){const v=String(s||'').toLowerCase();return v.includes('public domain')||v.includes('publicdomain')||v.includes('creativecommons.org/publicdomain/zero')||v.includes('creativecommons.org/publicdomain/mark')||/creativecommons\.org\/licenses\/by(-sa)?\//i.test(v)||/^cc0(?:\s|$)/i.test(v)||/^cc by(?:-sa)?(?:\s|$)/i.test(v)}
async function rightsFor(x){const u=new URL(x.url);if(u.hostname==='archive.org'){const parts=u.pathname.split('/');if(parts[1]!=='download'||!parts[2])return null;const id=parts[2];const r=await get('https://archive.org/metadata/'+encodeURIComponent(id));if(!r.ok)return null;const d=await r.json(),meta=d.metadata||{},files=d.files||[];const rights=String(meta.licenseurl||meta.license||meta.rights||'');if(!permittedLicense(rights))return null;const name=decodeURIComponent(parts.slice(3).join('/'));if(!files.some(f=>f.name===name&&Number(f.size)>0))return null;return {rightsUrl:meta.licenseurl||rights,licenseName:rights,title:x.title||meta.title||id,year:x.year||String(meta.year||'').slice(0,4),archiveIdentifier:id}}if(u.hostname==='upload.wikimedia.org'){const name=decodeURIComponent(u.pathname.split('/').pop());const api='https://commons.wikimedia.org/w/api.php?action=query&format=json&titles='+encodeURIComponent('File:'+name)+'&prop=imageinfo&iiprop=url|extmetadata';const r=await get(api,{accept:'application/json'});if(!r.ok)return null;const d=await r.json(),page=Object.values(d.query?.pages||{})[0],ii=page?.imageinfo?.[0],e=ii?.extmetadata||{},license=e.LicenseShortName?.value||'',url=e.LicenseUrl?.value||'';if(!permittedLicense(license)&&!permittedLicense(url))return null;return {rightsUrl:url,licenseName:license,title:x.title||name,year:x.year||''}}return null}
async function inspect(x){try{const rights=await rightsFor(x);if(!rights)return null;const h=await get(x.url,{Range:'bytes=0-63'});if(h.status!==206){await h.body?.cancel();return null}const range=h.headers.get('content-range')||'',type=(h.headers.get('content-type')||'').toLowerCase(),bytes=new Uint8Array(await h.arrayBuffer());if(!/^bytes 0-\d+\//i.test(range)||!(type.includes('video/mp4')||type.includes('octet-stream'))||bytes.length<12||String.fromCharCode(...bytes.slice(4,8))!=='ftyp')return null;return {...rights,title:x.title||rights.title,poster:x.logo||'',streamUrl:x.url,sourceName:x.feed,rightsVerified:true,transportVerified:true,playbackVerified:false,group:x.group||'أفلام مجانية',genres:Array.isArray(x.genres)?x.genres:[],imdb_id:x.imdb_id||'',kind:x.kind,sourcePage:x.sourcePage||''}}catch{return null}}
async function pool(items,worker,limit=8){const out=[];let i=0;await Promise.all(Array.from({length:limit},async()=>{while(i<items.length){const n=i++;const v=await worker(items[n]);if(v)out.push(v)}}));return out}
const CINEDANTAN_URL='https://raw.githubusercontent.com/yelabb/cinedantan/master/build/database/movies.json';
const NOMERCY_ATTRIBUTION_URL='https://raw.githubusercontent.com/NoMercy-Entertainment/nomercy-media/master/Films/ATTRIBUTION.json';
const NOMERCY_RAW='https://raw.githubusercontent.com/NoMercy-Entertainment/nomercy-media/master/';
function cinedantanFile(files){
 const rank=f=>{const s=String(f.format||'').toLowerCase();if(s.includes('h.264 hd'))return 0;if(s==='h.264')return 1;if(s.includes('mpeg4')&&!s.includes('512'))return 2;if(s.includes('512kb'))return 3;if(s.includes('256kb'))return 4;if(s.includes('64kb'))return 5;return 9};
 const mp4=(files||[]).filter(f=>/\.mp4$/i.test(String(f.url||'')));
 if(!mp4.length)return null;
 mp4.sort((a,b)=>rank(a)-rank(b));
 const bestRank=rank(mp4[0]),best=mp4.filter(f=>rank(f)===bestRank);
 if(best.length!==1)return null;
 const file=best[0],name=String(file.url||'').replace(/^\/+/, '');
 if(!name||/(?:part|cd|disc)[ _.-]?\d+|_\d{2,}[_-]\d{1,2}\b/i.test(name))return null;
 return name;
}
async function addCinedantan(all,feedStats){
 const id='Cinedantan public-domain archive index';
 try{
  const r=await get(CINEDANTAN_URL,{accept:'application/json'});
  if(!r.ok)throw Error('HTTP '+r.status);
  const rows=await r.json();
  const selected=(Array.isArray(rows)?rows:[]).filter(x=>x?.status==='free'&&x.identifier&&Array.isArray(x.aoFiles))
   .sort((a,b)=>Number(b.archiveDownloadCount||0)-Number(a.archiveDownloadCount||0))
   .slice(0,180);
  const candidates=selected.map(x=>{
   const name=cinedantanFile(x.aoFiles);if(!name)return null;
   const encodePath=s=>String(s).split('/').map(encodeURIComponent).join('/');
   const streamUrl='https://archive.org/download/'+encodeURIComponent(x.identifier)+'/'+encodePath(name);
   const genres=(Array.isArray(x.genre)?x.genre:[]).flatMap(g=>genreTags(g,'' )).filter(g=>g!=='غير مصنف');
   return {title:x.title||x.identifier,logo:'https://archive.org/services/img/'+encodeURIComponent(x.identifier),group:genres.join(', ')||'Public domain',genres,imdb_id:x.imdb||'',year:String(x.year||''),type:'movie',kind:'movie',url:streamUrl,feed:id,sourcePage:'https://archive.org/details/'+encodeURIComponent(x.identifier),archiveIdentifier:x.identifier};
  }).filter(Boolean);
  const accepted=await pool(candidates,inspect,8);
  all.push(...accepted);
  feedStats.push({feed:id,status:r.status,parsed:selected.length,checked:candidates.length,accepted:accepted.length,source:'Cinedantan index + per-item Internet Archive rights and MP4 range checks'});
 }catch(e){feedStats.push({feed:id,error:String(e.message||e),parsed:0,checked:0,accepted:0})}
}
function hlsMasterVariants(text,baseUrl){
 const lines=String(text||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean),out=[];
 for(let i=0;i<lines.length;i++){
  if(!lines[i].startsWith('#EXT-X-STREAM-INF:'))continue;
  const uri=lines.slice(i+1).find(s=>s&&!s.startsWith('#'));if(!uri)continue;
  const attrs=lines[i],res=attrs.match(/RESOLUTION=(\d+)x(\d+)/i),w=res?Number(res[1]):0;
  out.push({url:new URL(uri,baseUrl).href,width:w,sdr:/SDR/i.test(attrs),h264:/avc1/i.test(attrs),hevc:/hvc1|hev1/i.test(attrs),line:attrs});
 }
 return out.sort((a,b)=>Number(b.sdr)-Number(a.sdr)||Number(b.h264)-Number(a.h264)||Number(a.hevc)-Number(b.hevc)||b.width-a.width);
}
async function readFirstBytes(response){
 if(!response.ok)return false;
 if(response.status===206){const b=await response.arrayBuffer();return b.byteLength>0}
 const reader=response.body?.getReader();if(!reader)return false;
 try{const first=await reader.read();await reader.cancel();return !!first.value?.length}catch{try{await reader.cancel()}catch{}return false}
}
async function inspectNoMercyFilm(film){
 try{
  if(!film?.self_hosted_path||!permittedLicense(film.license))return null;
  const dir=String(film.self_hosted_path).replace(/^\/+|\/+$/g,'');
  const name=dir.split('/').pop();
  const manifestUrl=NOMERCY_RAW+dir.split('/').map(encodeURIComponent).join('/')+'/'+encodeURIComponent(name+'.NoMercy.m3u8');
  const master=await get(manifestUrl,{accept:'application/vnd.apple.mpegurl'});
  if(!master.ok)return null;
  const body=await master.text();if(!/#EXTM3U/i.test(body))return null;
  const variants=hlsMasterVariants(body,manifestUrl);if(!variants.length)return null;
  let segmentOk=false;
  for(const candidate of variants.slice(0,3)){
   const child=await get(candidate.url,{accept:'application/vnd.apple.mpegurl'});if(!child.ok)continue;
   const childText=await child.text();if(!/#EXTM3U/i.test(childText)||!/#EXTINF:/i.test(childText))continue;
   const map=childText.match(/#EXT-X-MAP:[^\n]*URI="([^"]+)"/i);
   const segment=map?.[1]||childText.split(/\r?\n/).map(s=>s.trim()).find(s=>s&&!s.startsWith('#')&&/\.(?:m4s|mp4|ts)(?:\?|$)/i.test(s));
   if(!segment)continue;
   const segmentUrl=new URL(segment,candidate.url).href;
   const probe=await get(segmentUrl,{Range:'bytes=0-127',accept:'*/*'},12000);
   segmentOk=await readFirstBytes(probe);if(segmentOk)break;
  }
  if(!segmentOk)return null;
  return {title:film.title||name,year:String(film.year||''),licenseName:film.license,rightsUrl:film.license_url||'https://creativecommons.org/',poster:'',streamUrl:manifestUrl,sourceName:'NoMercy · Blender open movies',rightsVerified:true,transportVerified:true,playbackVerified:false,group:'Open animation',genres:['Animation'],kind:'movie',sourcePage:film.source_alt||film.source||'https://studio.blender.org/films/'};
 }catch{return null}
}
async function addNoMercy(all,feedStats){
 const id='NoMercy Blender open movies · HLS';
 try{
  const r=await get(NOMERCY_ATTRIBUTION_URL,{accept:'application/json'});
  if(!r.ok)throw Error('HTTP '+r.status);
  const data=await r.json(),films=Array.isArray(data.films)?data.films:[];
  const accepted=await pool(films,inspectNoMercyFilm,4);
  all.push(...accepted);
  feedStats.push({feed:id,status:r.status,parsed:films.length,checked:films.length,accepted:accepted.length,transport:'HLS master + variant manifest + first media segment'});
 }catch(e){feedStats.push({feed:id,error:String(e.message||e),parsed:0,checked:0,accepted:0})}
}
async function main(){const all=[],feedStats=[];for(const feed of FEEDS){try{const r=await get(feed.url);if(!r.ok){feedStats.push({feed:feed.id,status:r.status,parsed:0,checked:0,accepted:0});continue}const parsed=parse(await r.text(),feed).slice(0,feed.limit);const accepted=await pool(parsed,inspect,8);all.push(...accepted);feedStats.push({feed:feed.id,status:r.status,parsed:parsed.length,checked:parsed.length,accepted:accepted.length})}catch(e){feedStats.push({feed:feed.id,error:e.message,parsed:0,checked:0,accepted:0})}}await addCinedantan(all,feedStats);await addNoMercy(all,feedStats);const unique=[...new Map(all.map(x=>[x.streamUrl,x])).values()];await mkdir('cinema',{recursive:true});await writeFile('cinema/standalone-candidates.json',JSON.stringify({schema:3,generatedAt:new Date().toISOString(),feedStats,items:unique},null,2)+'\n');console.log(JSON.stringify({feedStats,candidates:unique.length}));if(!unique.length)console.warn('No rights-verified transport candidates found.')}
main().catch(e=>{console.error(e);process.exit(1)});
