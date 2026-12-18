'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const {chromium}=require('playwright');
const input='cinema/standalone-candidates.json';
const output='cinema/standalone-playable.json';
const report='cinema/standalone-playback-report.json';
const data=JSON.parse(fs.readFileSync(input,'utf8'));
const appSource=fs.readFileSync('sharaf-cinema-standalone.js','utf8');
new vm.Script(appSource,{filename:'sharaf-cinema-standalone.js'});
const sourceRegistry=JSON.parse(fs.readFileSync('cinema/m3u-sources.json','utf8'));
if((sourceRegistry.sources||[]).length<10)throw new Error('Expanded Cinema source registry is unexpectedly small.');
if(!appSource.includes('function loadHls()')||!appSource.includes('standalone-playable.json'))throw new Error('Cinema app is missing HLS playback or actual playback-proof integration.');
const eligible=(data.items||[]).filter(x=>x.rightsVerified===true&&x.transportVerified===true&&typeof x.streamUrl==='string'&&x.streamUrl.startsWith('https://'));
const isHls=x=>/\.m3u8(?:$|\?)/i.test(x.streamUrl);
const movies=eligible.filter(x=>x.kind!=='series'&&!isHls(x)).slice(0,15);
const series=eligible.filter(x=>x.kind==='series'&&!isHls(x)).slice(0,15);
const hls=eligible.filter(isHls).slice(0,3);
const candidates=[...new Map([...movies,...series,...hls].map(x=>[x.streamUrl,x])).values()];
async function testDirect(page,url){
 return page.evaluate(url=>new Promise(resolve=>{
  const v=document.querySelector('#v');let done=false;
  const finish=x=>{if(done)return;done=true;clearTimeout(timer);resolve(x)};
  const timer=setTimeout(()=>finish({ok:false,reason:'timeout waiting for video progress'}),25000);
  v.addEventListener('error',()=>finish({ok:false,reason:'media error',code:v.error?.code}),{once:true});
  v.addEventListener('playing',()=>{const start=Date.now();const tick=()=>{if(v.currentTime>=1)finish({ok:true,currentTime:v.currentTime,duration:Number.isFinite(v.duration)?v.duration:null});else if(Date.now()-start>14000)finish({ok:false,reason:'playback time did not advance'});else setTimeout(tick,250)};tick()},{once:true});
  v.src=url;v.load();v.play().catch(e=>finish({ok:false,reason:e.name+': '+e.message}));
 }),url);
}
async function testHls(page,url){
 await page.addScriptTag({url:'https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js'});
 return page.evaluate(url=>new Promise(resolve=>{
  const v=document.querySelector('#v');let done=false,hls=null;
  const finish=x=>{if(done)return;done=true;clearTimeout(timer);try{hls?.destroy()}catch{}resolve(x)};
  const timer=setTimeout(()=>finish({ok:false,reason:'HLS playback timed out'}),35000);
  v.addEventListener('error',()=>finish({ok:false,reason:'media error',code:v.error?.code}),{once:true});
  v.addEventListener('playing',()=>{const start=Date.now();const tick=()=>{if(v.currentTime>=1)finish({ok:true,currentTime:v.currentTime,duration:Number.isFinite(v.duration)?v.duration:null});else if(Date.now()-start>16000)finish({ok:false,reason:'HLS time did not advance'});else setTimeout(tick,250)};tick()},{once:true});
  if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=url;v.load();v.play().catch(e=>finish({ok:false,reason:e.name+': '+e.message}));return}
  if(!window.Hls||!Hls.isSupported()){finish({ok:false,reason:'Hls.js is not supported in test browser'});return}
  hls=new Hls({enableWorker:false,lowLatencyMode:false,backBufferLength:30});
  hls.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal)finish({ok:false,reason:'fatal HLS '+d.details})});
  hls.on(Hls.Events.MANIFEST_PARSED,()=>v.play().catch(e=>finish({ok:false,reason:e.name+': '+e.message})));
  hls.loadSource(url);hls.attachMedia(v);
 }),url);
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 const approved=[],failed=[];
 try{
  for(const x of candidates){
   const page=await browser.newPage();
   try{
    await page.setContent('<!doctype html><meta charset="utf-8"><video id="v" muted playsinline crossorigin="anonymous" preload="auto"></video>');
    const result=isHls(x)?await testHls(page,x.streamUrl):await testDirect(page,x.streamUrl);
    if(result.ok){
     approved.push({...x,playbackVerified:true,playbackTestedAt:new Date().toISOString(),playbackEvidence:(isHls(x)?'Hls.js HLS playback':'Chromium MP4 playback')+' currentTime advanced >= 1 second'});
     console.log('PLAYABLE',x.title,result);
    }else{
     failed.push({title:x.title,url:x.streamUrl,sourceName:x.sourceName,format:isHls(x)?'HLS':'MP4',...result});
     console.log('NOT PLAYABLE',x.title,result);
    }
   }catch(e){failed.push({title:x.title,url:x.streamUrl,sourceName:x.sourceName,reason:e.message,format:isHls(x)?'HLS':'MP4'});console.log('PLAYBACK ERROR',x.title,e.message)}
   finally{await page.close()}
  }
 }finally{await browser.close()}
 const summary={
  tested:candidates.length,passed:approved.length,failed:failed.length,
  passedMovies:approved.filter(x=>x.kind!=='series').length,
  passedEpisodes:approved.filter(x=>x.kind==='series').length,
  testedMovies:movies.length,testedEpisodes:series.length,
  testedHls:hls.length,passedHls:approved.filter(isHls).length,
  minimumRequired:5,generatedAt:new Date().toISOString(),
  approved:approved.map(x=>({title:x.title,year:x.year,licenseName:x.licenseName,rightsUrl:x.rightsUrl,playbackTestedAt:x.playbackTestedAt,sourceName:x.sourceName,format:isHls(x)?'HLS':'MP4'})),
  failures:failed
 };
 fs.writeFileSync(report,JSON.stringify(summary,null,2)+'\n');
 fs.writeFileSync(output,JSON.stringify({schema:2,generatedAt:new Date().toISOString(),verification:'Actual Chromium playback advanced at least one second; HLS uses Hls.js',items:approved},null,2)+'\n');
 if(approved.length<5){console.error('PLAYBACK GATE FAILED: '+approved.length+' playable titles; at least 5 required. Report: '+report);process.exit(2)}
 console.log('PLAYBACK GATE PASSED:',approved.length,'titles; HLS:',summary.passedHls+'/'+summary.testedHls,'Report:',report);
})().catch(e=>{console.error(e);process.exit(1)});
