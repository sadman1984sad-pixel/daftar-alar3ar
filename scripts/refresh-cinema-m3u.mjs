// Refresh many openly licensed/public-domain M3U VOD feeds.
// Only direct HTTPS media files from reviewed open-media hosts are admitted.
// Entries are grouped by normalized title so one film can expose alternate playlist sources.
// Independent feeds: Archive Watch, Stream Feeds, and SimpleIPTV supplement the existing VOD directories.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const N='https://nexonic-technologies.github.io/nexonic-iptv/playlists';
const SOURCES=[
 {id:'online-movies',name:'OnlineM3U · Public domain movies',type:'movie',url:'https://raw.githubusercontent.com/OnlineM3U/publicdomainm3u/main/movies.m3u',evidence:'https://github.com/OnlineM3U/publicdomainm3u'},
 {id:'online-series',name:'OnlineM3U · Public domain series',type:'series',url:'https://raw.githubusercontent.com/OnlineM3U/publicdomainm3u/main/series.m3u',evidence:'https://github.com/OnlineM3U/publicdomainm3u'},
 {id:'legalfree-movies',name:'Public Domain VOD · Movies',type:'movie',url:'https://theitguyglobal.github.io/legalFreeIPTVplaylist/movies.m3u',evidence:'https://theitguyglobal.github.io/legalFreeIPTVplaylist/credits.html'},
 {id:'iptvnexus-movies',name:'IPTV Nexus · Free VOD Movies',type:'movie',url:'https://dearbulut.github.io/iptv/playlists/vod/movies.m3u',evidence:'https://github.com/dearbulut/iptv'},
 {id:'iptvnexus-series',name:'IPTV Nexus · Free VOD Series',type:'series',url:'https://dearbulut.github.io/iptv/playlists/vod/series.m3u',evidence:'https://github.com/dearbulut/iptv'},
 {id:'archivewatch-vod',name:'Archive Watch · Films and series',type:'mixed',url:'https://archivewatch.org/feeds/archivewatch.m3u',evidence:'https://archivewatch.org/'},
 {id:'streamfeeds-archive-movies',name:'Stream Feeds · Internet Archive movies',type:'movie',url:'https://streamfeeds.github.io/web/m3u/eng-archive-films.m3u8',evidence:'https://streamfeeds.github.io/web/sources/eng-archive-films.html'},
 {id:'simpleiptv-open-films',name:'SimpleIPTV · Open and public-domain films',type:'movie',url:'https://simpleiptv.app/sample-playlist.m3u',evidence:'https://simpleiptv.app/credits/'},
 // Keep the broad open-media feed ahead of overlapping Nexonic VOD playlists so URL de-duplication
 // preserves its licence/author attribution instead of attributing those same files to generic VOD feeds.
 {id:'nexonic-media-all',name:'Nexonic · Open Media',type:'mixed',url:N+'/media/all.m3u',evidence:'https://github.com/nexonic-technologies/nexonic-iptv'},
 {id:'nexonic-movies',name:'Nexonic · VOD Movies',type:'movie',url:N+'/vod/movies.m3u',evidence:'https://github.com/nexonic-technologies/nexonic-iptv'},
 {id:'nexonic-series',name:'Nexonic · VOD Series',type:'series',url:N+'/vod/series.m3u',evidence:'https://github.com/nexonic-technologies/nexonic-iptv'},
 ...['films','documentary','animation','history','science','silent'].map(k=>({id:'nexonic-media-'+k,name:'Nexonic · Open Media '+k,type:'mixed',url:N+'/media/'+k+'.m3u',evidence:'https://github.com/nexonic-technologies/nexonic-iptv'})),
 ...['adventure','animation','comedy','crime','documentary','drama','family','horror','musical','mystery','noir','romance','scifi-horror','scifi','silent','war','western'].map(k=>({id:'nexonic-genre-'+k,name:'Nexonic · VOD genre '+k,type:'movie',url:N+'/vod/genres/'+k+'.m3u',evidence:'https://github.com/nexonic-technologies/nexonic-iptv'})),
 ...['1880s','1890s','1900s','1910s','1920s','1930s','1940s','1950s','1960s','1970s','1980s','1990s','2000s','2010s','2020s'].map(k=>({id:'nexonic-decade-'+k,name:'Nexonic · VOD decade '+k,type:'movie',url:N+'/vod/decades/'+k+'.m3u',evidence:'https://github.com/nexonic-technologies/nexonic-iptv'}))
];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url,headers={},timeout=18000){const c=new AbortController(),t=setTimeout(()=>c.abort(),timeout);try{return await fetch(url,{headers,signal:c.signal,redirect:'follow'})}finally{clearTimeout(t)}}
function parse(text,source){
 const out=[];let meta={};
 const isNexonicMedia=source.id.startsWith('nexonic-media-');
 for(const raw of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
  const line=raw.trim();if(!line)continue;
  if(line.startsWith('#EXTINF')){
   let quoted=false,comma=-1;
   for(let i=8;i<line.length;i++){if(line[i]==='"')quoted=!quoted;else if(line[i]===','&&!quoted){comma=i;break}}
   const a=comma<0?line.slice(8):line.slice(8,comma);
   const attr=k=>a.match(new RegExp('(?:^|\\s)'+k+'="([^"]*)"','i'))?.[1]||'';
   meta={
    title:attr('tvg-name')||(comma<0?'':line.slice(comma+1).trim().replace(/^"|"$/g,'')),
    group:attr('group-title'),logo:attr('tvg-logo'),
    kind:attr('tvg-type')||attr('x-type'),
    license:attr('x-licence')||attr('license'),
    author:attr('x-author'),
    year:attr('year')||attr('tvg-year')||attr('x-year'),
    imdbId:attr('imdb-id')||attr('imdb_id')||attr('imdb'),
    tmdbId:attr('tmdb-id')||attr('tmdb_id')||attr('tmdb'),
    description:attr('tvg-description')||attr('description'),
    country:attr('tvg-country'),language:attr('tvg-language'),
    sourceUrl:attr('x-source')
   };
   continue;
  }
  if(line.startsWith('#'))continue;
  try{
   const u=new URL(line);
   if(u.protocol!=='https:'||!/(^|\.)archive\.org$|(^|\.)wikimedia\.org$|(^|\.)blender\.org$/.test(u.hostname)||!/\.(mp4|m4v|webm|ogv|ogg|mov|mkv|avi|3gp|mpd|m3u8|ts)$/i.test(u.pathname)||!meta.title||(meta.license&&/NC|NON.?COMMERCIAL/i.test(meta.license))){meta={};continue}
   const declared=String(meta.kind||'').trim().toLowerCase();
   const group=String(meta.group||'').trim();
   const openMediaGroup=/^Open media\s*[·:|/]\s*(?:films?|silent films?|documentaries|animation|science and space|history and newsreels)$/i.test(group);
   const hasOpenMediaRights=!!meta.license&&(!/^CC BY(?:-SA)?\b/i.test(meta.license)||!!meta.author||/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/i.test(meta.sourceUrl||''));
   let type=null;
   if(/^(movie|film|vod-movie|feature-film)s?$/.test(declared))type='movie';
   else if(/^(series|show|tvshow|episode)s?$/.test(declared))type='series';
   else if(source.type==='movie'||source.type==='series')type=source.type;
   else if(isNexonicMedia&&openMediaGroup&&hasOpenMediaRights)type='movie';
   else if(/^(movies?|films?)(?:\s*[:|/]|$)/i.test(group))type='movie';
   else if(/^(series|shows?|episodes?)(?:\s*[:|/]|$)/i.test(group))type='series';
   if(!type){meta={};continue}
   out.push({
    title:meta.title,group:group||'غير مصنف',poster:meta.logo||'',url:u.href,type,
    license:meta.license||'Source-level public-domain/open-media claim',author:meta.author||'',
    year:meta.year||'',imdb_id:meta.imdbId||'',tmdb_id:meta.tmdbId||'',
    description:meta.description||'',country:meta.country||'',language:meta.language||'',
    sourceId:source.id,sourceName:source.name,evidence:meta.sourceUrl||source.evidence,
    genres:classifyGenres(meta.group,meta.title)
   });
   meta={};
  }catch{meta={}}
 }
 return out;
}
function norm(s){return String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\(\s*\d{4}\s*\)|\b(18|19|20)\d{2}\b/g,' ').replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim().replace(/\s+/g,' ')}

function classifyGenres(group,title){const s=(String(group||'')+' '+String(title||'')).toLowerCase();const rules=[['أكشن',/action|action-adventure|أكشن|حركة/],['إثارة',/thriller|suspense|إثارة|تشويق/],['رعب',/horror|scary|رعب/],['مغامرة',/adventure|مغامرة/],['جريمة',/crime|gangster|detective|جريمة/],['خيال علمي',/sci[ -]?fi|science fiction|fantasy|خيال علمي|فانتازيا/],['غموض',/mystery|noir|غموض|بوليسي/],['دراما',/drama|دراما/],['كوميديا',/comedy|كوميدي|كوميديا/],['رومانسية',/romance|romantic|رومانسي/],['عائلي',/family|عائلي/],['أطفال',/kids|children|childrens|أطفال|طفل/],['رسوم متحركة',/animation|animated|cartoon|anime|أنمي|كرتون|رسوم/],['وثائقي',/documentary|وثائقي/],['علمي',/science|space|astronomy|science and space|علمي|فضاء/],['تاريخي',/history|historical|biography|تاريخي|سيرة/],['حربي',/war|military|حربي|حرب/],['كلاسيكي',/classic|silent|film noir|كلاسيكي|صامت/]];const out=rules.filter(([,re])=>re.test(s)).map(([name])=>name);return out.length?out:['غير مصنف']}
async function verify(x){try{const ext=new URL(x.url).pathname.toLowerCase().split('.').pop();if(ext==='m3u8'){const r=await get(x.url,{},15000);if(!r.ok)return false;const body=(await r.text()).slice(0,160000);return /#EXTM3U/i.test(body)&&/#EXT-X-ENDLIST/i.test(body)}if(ext==='mpd'){const r=await get(x.url,{},15000);if(!r.ok)return false;const body=(await r.text()).slice(0,100000);return /<MPD\b/i.test(body)&&/type=["']static["']/i.test(body)}const r=await get(x.url,{Range:'bytes=0-575',Accept:'application/octet-stream,video/*;q=0.9,*/*;q=0.5'},12000);if(r.status!==206){await r.body?.cancel();return false}const range=r.headers.get('content-range')||'';if(!/^bytes\s+0-\d+\/\d+/i.test(range)){await r.body?.cancel();return false}const b=new Uint8Array(await r.arrayBuffer()),ascii=(start,end)=>String.fromCharCode(...b.slice(start,end));if(['mp4','m4v','mov','3gp'].includes(ext))return b.length>=12&&ascii(4,8)==='ftyp';if(['webm','mkv'].includes(ext))return b.length>=4&&b[0]===0x1a&&b[1]===0x45&&b[2]===0xdf&&b[3]===0xa3;if(['ogg','ogv'].includes(ext))return b.length>=4&&ascii(0,4)==='OggS';if(ext==='avi')return b.length>=12&&ascii(0,4)==='RIFF'&&ascii(8,12)==='AVI ';if(ext==='ts')return b.length>=377&&b[0]===0x47&&b[188]===0x47&&b[376]===0x47;return false}catch{return false}}
async function pool(items,limit,fn){let cursor=0;await Promise.all(Array.from({length:limit},async()=>{while(cursor<items.length){const i=cursor++;await fn(items[i],i)}}))}
async function main(){const reports=[],raw=[];await pool(SOURCES,6,async s=>{try{const r=await get(s.url,{'user-agent':'SharafCinemaM3URefresh/2.0'});if(!r.ok)throw Error('HTTP '+r.status);const entries=parse(await r.text(),s);raw.push(...entries);reports.push({id:s.id,ok:true,parsed:entries.length})}catch(e){reports.push({id:s.id,ok:false,error:String(e.message||e)})}});const unique=new Map();for(const x of raw)if(!unique.has(x.url))unique.set(x.url,x);const candidates=[...unique.values()],passed=[];
const verificationCandidates=SOURCES.flatMap(s=>candidates.filter(x=>x.sourceId===s.id).slice(0,6));
await pool(verificationCandidates,24,async x=>{
 if(await verify(x))passed.push({...x,verifiedAt:new Date().toISOString(),verification:'HTTP range or static manifest + '+new URL(x.url).pathname.split('.').pop().toUpperCase()+' container signature'});
});
const verifiedByUrl=new Map(passed.map(x=>[x.url,x]));
// Keep every eligible M3U listing for the user to browse; only the small sample above
// is labelled as container-verified. Playback is tested separately in the real app browser gate.
const listed=candidates.map(x=>verifiedByUrl.has(x.url)
 ? {...x,...verifiedByUrl.get(x.url),sampleVerified:true}
 : {...x,verification:'Listed in M3U feed; not individually tested',sampleVerified:false});const sourceRank=id=>id==='legalfree-movies'?0:id.startsWith('online-')?1:id.startsWith('nexonic-')?2:id.startsWith('iptvnexus-')?3:id==='archivewatch-vod'?4:id==='streamfeeds-archive-movies'?5:id==='simpleiptv-open-films'?6:9;
listed.sort((a,b)=>sourceRank(a.sourceId)-sourceRank(b.sourceId)||Number(!!b.sampleVerified)-Number(!!a.sampleVerified)||String(a.title).localeCompare(String(b.title)));
const releaseYear=x=>{const y=Number(x.year||String(x.title||'').match(/\b(18|19|20)\d{2}\b/)?.[0]||0);return y>=1888&&y<=2026?String(y):'unknown'};
const groups=new Map();for(const x of listed){const key=x.type+':'+norm(x.title)+':'+releaseYear(x);if(!norm(x.title))continue;let g=groups.get(key);if(!g){g={id:'m3u:'+key,title:x.title,group:x.group,poster:x.poster,type:x.type,year:x.year||'',imdb_id:x.imdb_id||'',tmdb_id:x.tmdb_id||'',description:x.description||'',country:x.country||'',language:x.language||'',license:x.license||'',author:x.author||'',variants:[],sources:[],genres:[],verifiedAt:new Date().toISOString()};groups.set(key,g)}if(!g.poster&&x.poster)g.poster=x.poster;if(!g.year&&x.year)g.year=x.year;if(!g.imdb_id&&x.imdb_id)g.imdb_id=x.imdb_id;if(!g.tmdb_id&&x.tmdb_id)g.tmdb_id=x.tmdb_id;if(!g.description&&x.description)g.description=x.description;if(!g.country&&x.country)g.country=x.country;if(!g.language&&x.language)g.language=x.language;if(!g.license&&x.license)g.license=x.license;if(!g.author&&x.author)g.author=x.author;for(const genre of (x.genres||[]))if(!g.genres.includes(genre))g.genres.push(genre);if(!g.variants.some(v=>v.url===x.url))g.variants.push({url:x.url,label:x.sourceName+' · '+new URL(x.url).pathname.split('.').pop().toUpperCase(),sourceId:x.sourceId,sourceName:x.sourceName,evidence:x.evidence,license:x.license||'',author:x.author||'',verification:x.verification,sampleVerified:!!x.sampleVerified});if(!g.sources.includes(x.sourceName))g.sources.push(x.sourceName)}// Retain the previously published M3U library so a feed outage cannot empty Cinema.
let previousItems=[];
try{const previous=JSON.parse(await readFile('cinema/m3u-catalog.json','utf8'));previousItems=Array.isArray(previous.items)?previous.items:[]}catch{}
const activeSourceIds=new Set(SOURCES.map(source=>source.id));
for(const [previousIndex,old] of previousItems.entries()){
 const titleKey=norm(old.title);if(!titleKey||!old.type||!Array.isArray(old.variants))continue;
 const key=old.type+':'+titleKey+':'+releaseYear(old);
 let g=groups.get(key);
 if(!g){g={...old,id:old.id||'m3u:'+key,variants:[],sources:[],genres:Array.isArray(old.genres)?old.genres.slice():[],verifiedAt:old.verifiedAt||new Date().toISOString()};groups.set(key,g)}
 if(g.previousIndex===undefined)g.previousIndex=previousIndex;
 if(!g.poster&&old.poster)g.poster=old.poster;
 if(!g.year&&old.year)g.year=old.year;
 if(!g.imdb_id&&old.imdb_id)g.imdb_id=old.imdb_id;
 if(!g.tmdb_id&&old.tmdb_id)g.tmdb_id=old.tmdb_id;
 if(!g.description&&old.description)g.description=old.description;
 if(!g.country&&old.country)g.country=old.country;
 if(!g.language&&old.language)g.language=old.language;
 for(const genre of old.genres||[])if(!g.genres.includes(genre))g.genres.push(genre);
 for(const v of old.variants){
  if(!activeSourceIds.has(v.sourceId)||!v.url||!v.evidence||g.variants.some(existing=>existing.url===v.url))continue;
  g.variants.push({...v,verification:v.verification||'Previously catalogued M3U variant',retainedFromPrevious:true});
  const sourceName=v.sourceName||v.sourceId;if(sourceName&&!g.sources.includes(sourceName))g.sources.push(sourceName);
 }
}
const knownVariant=v=>!!(v.sampleVerified||/HTTP range or static manifest/.test(v.verification||''));
for(const g of groups.values())g.variants.sort((a,b)=>Number(knownVariant(b))-Number(knownVariant(a)));
let prunedRetiredOnlyTitles=0;for(const [key,g] of groups){if(!g.variants.length){groups.delete(key);prunedRetiredOnlyTitles++}}
const items=[...groups.values()].map(g=>({...g,sourceCount:(g.sources||[]).length,variantCount:g.variants.length}));
items.sort((a,b)=>(a.previousIndex??Number.MAX_SAFE_INTEGER)-(b.previousIndex??Number.MAX_SAFE_INTEGER)||Number(b.variants.some(knownVariant))-Number(a.variants.some(knownVariant))||String(a.title).localeCompare(String(b.title)));
if(!passed.length)throw Error('No M3U variants passed the per-feed sample check; previous catalogue preserved. '+JSON.stringify(reports));
const catalogueVariants=items.reduce((n,item)=>n+item.variants.length,0);
const verifiedVariants=items.reduce((n,item)=>n+item.variants.filter(knownVariant).length,0);
await mkdir('cinema',{recursive:true});const payload={schema:2,generatedAt:new Date().toISOString(),refreshHours:24,matching:'normalized title + release year; new source variants are sample-verified and untested listings are labelled; retired-feed variants are excluded',sources:SOURCES.map(({id,name,url,evidence,type})=>({id,name,url,evidence,type})),reports,counts:{sources:SOURCES.length,feedsFetched:reports.filter(x=>x.ok).length,uniqueCandidates:candidates.length,verifiedVariants,catalogueVariants,sampledVerifiedVariants:passed.length,previousCatalogueTitles:previousItems.length,retainedTitles:items.filter(x=>x.variants.some(v=>v.retainedFromPrevious)).length,prunedRetiredOnlyTitles,matchedTitles:items.length,multiSourceTitles:items.filter(x=>x.variantCount>1).length,movies:items.filter(x=>x.type==='movie').length,genreCounts:Object.fromEntries([...new Set(items.flatMap(x=>x.genres||[]))].map(g=>[g,items.filter(x=>(x.genres||[]).includes(g)).length])),series:items.filter(x=>x.type==='series').length},items};await writeFile('cinema/m3u-catalog.json',JSON.stringify(payload,null,2)+'\n');console.log(JSON.stringify({counts:payload.counts,reports},null,2))}
main().catch(e=>{console.error(e);process.exit(1)});
