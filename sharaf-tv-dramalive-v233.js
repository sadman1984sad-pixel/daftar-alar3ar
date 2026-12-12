(()=>{'use strict';
const root=document.getElementById('sharafTelevisionMount');
if(!root||root.dataset.dramaliveV232==='1')return;
root.dataset.dramaliveV232='1';
// Bind the match handoff before optional UI initialization.
window.addEventListener('sharaf:find-match-channels',e=>{try{sharafHandleMatchChannelSearch(e.detail||{});}catch(err){console.error('Sharaf match-to-TV handoff',err);const s=document.getElementById('stv2-status');if(s)s.textContent='تعذر تجهيز قنوات المباراة. افتح إدارة قوائم M3U ثم أعد المحاولة.';}});
root.dataset.sharafTvLayout='v217'; const tv217Style=document.createElement('style');tv217Style.textContent='#television .stv2-playlist-actions{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}#television .stv2-playlist-actions button{font-size:11px;padding:6px 9px;min-height:30px}#television .stv2-playlist{display:block}#television .stv2-countries-toggle{width:100%;min-height:44px;margin:8px 0;padding:10px 12px;border:1px solid #269ad0;border-radius:12px;background:linear-gradient(120deg,#0b4777,#087eae);color:#f3fbff;font-weight:850}#television .stv2-country-browser{margin:8px 0 12px;padding:12px;border:1px solid #2b7399;border-radius:14px;background:#071c31}#television .stv2-country-browser-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;color:#eaf8ff}#television .stv2-country-browser-head strong{font-size:13px}#television .stv2-country-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:9px}#television .stv2-country-card{display:flex;align-items:center;gap:8px;min-width:0;min-height:54px;padding:8px;border:1px solid #2b6388;border-radius:11px;background:#0d2943;color:#f3faff;text-align:right}#television .stv2-country-card .flag{font-size:22px;flex:0 0 28px;text-align:center}#television .stv2-country-card .meta{display:grid;gap:3px;min-width:0}#television .stv2-country-card strong{font-size:11px;overflow-wrap:anywhere}#television .stv2-country-card small{font-size:9px;color:#9dbbd1}#television .stv2-country-browser-empty{padding:14px;text-align:center;color:#a9c5d9;font-size:11px;line-height:1.8}@media(max-width:360px){#television .stv2-country-grid{grid-template-columns:1fr}}';document.head.appendChild(tv217Style);tv217Style.textContent+="\n#television .stv2-prime-league-link{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:38px;margin-top:12px;padding:8px 13px;border:1px solid #20b7d0;border-radius:999px;background:linear-gradient(120deg,#075d83,#073a5d);color:#e8fbff;text-decoration:none;font-size:12px;font-weight:850;box-shadow:0 0 16px #12bfe533}\n#television .stv2-prime-league-link:focus-visible{outline:2px solid #9beeff;outline-offset:3px}\n#television .stv2-player-empty{z-index:3}\n#television #stv2-video{position:relative;z-index:1}\n#television .stv2-player-actions{transition:opacity .25s ease,transform .25s ease}\n#television .stv2-player-card.stv2-controls-hidden .stv2-player-tools{opacity:0;pointer-events:none;transform:translateY(8px)}\n#television .stv2-video-wrap video{transition:transform .18s ease;transform-origin:center center}\n#television .stv2-shot-preview{position:fixed;inset:0;z-index:99999;background:rgba(0,8,20,.92);display:flex;align-items:center;justify-content:center;padding:16px}\n#television .stv2-shot-preview[hidden]{display:none}\n#television .stv2-shot-card{width:min(96vw,720px);max-height:92vh;overflow:auto;background:#0b233b;border:1px solid #27799c;border-radius:16px;padding:14px;color:#effaff;display:grid;gap:12px}\n#television .stv2-shot-card img{display:block;width:100%;max-height:65vh;object-fit:contain;background:#020914;border-radius:10px}\n#television .stv2-shot-actions{display:flex;flex-wrap:wrap;gap:8px}\n#television .stv2-shot-actions button{flex:1;min-height:42px;border:1px solid #27799c;border-radius:10px;background:#123a59;color:#fff;font-weight:800;padding:8px}\n#television .stv2-player-actions button,#television .stv2-player-actions select{min-height:38px}\n";
const STORE='sharaf_tv_playlists_v200',FAV='sharaf_tv_favorites_v200',RECENT='sharaf_tv_recent_v200';
let playlists=read(STORE,[]),favorites=read(FAV,[]),recent=read(RECENT,[]),workingUrls=read('sharaf_tv_working_urls_v210',[]),failedUrls=read('sharaf_tv_failed_urls_v222',[]),channels=[],channelRenderLimit=80,activePlaylist='',activeGroup='الكل',activeCountry='الكل',activeLanguage='الكل',activeViewMode='watchable',currentChannel=null,hls=null,mpeg=null,dash=null,activeTab='world',epgPrograms=[],epgChannels={},qualityChoices=[],autoRetryCount=0,autoRetryTimer=null,tvDownloadedBytes=0;
const satelliteGuide=[{"id":"ns-11747-1","name":"Al Qahera News","logo":"","group":"قنوات فضائية","epg":"","url":"https://bcovlive-a.akamaihd.net/d30cbb3350af4cb7a6e05b9eb1bfd850/eu-west-1/6057955906001/profile_0/chunklist.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"https://alqaheranews.net/"},{"id":"ns-11747-2","name":"Sudan TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11747-3","name":"Yemen TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11747-4","name":"Al Qahera News HD","logo":"","group":"قنوات فضائية","epg":"","url":"https://bcovlive-a.akamaihd.net/d30cbb3350af4cb7a6e05b9eb1bfd850/eu-west-1/6057955906001/profile_0/chunklist.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"https://alqaheranews.net/"},{"id":"ns-11747-5","name":"Al Ahly TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11747-6","name":"Alarabiya","logo":"","group":"قنوات فضائية","epg":"","url":"https://live.alarabiya.net/alarabiapublish/alarabiya.smil/playlist.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"https://www.alarabiya.net/live-stream"},{"id":"ns-11747-7","name":"Al Hadath","logo":"","group":"قنوات فضائية","epg":"","url":"https://av.alarabiya.net/alarabiapublish/alhadath.smil/playlist.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"https://www.alarabiya.net/live-stream"},{"id":"ns-11747-8","name":"Mdeeh","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11747-9","name":"Al-Nahar Life","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11747-10","name":"Yemen Today TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11747-11","name":"Al Ahly TV (SD)","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11747 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11766-12","name":"Al Kahera Wal Nas","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11766 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11766-13","name":"Qanaat 1","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11766 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11766-14","name":"Qanaat 1 HD","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11766 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11766-15","name":"Nile Culture","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11766 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11766-16","name":"Saba TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11766 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11766-17","name":"Azhari TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11766 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11766-18","name":"BBC News Middle East","logo":"","group":"قنوات فضائية","epg":"","url":"https://vs-cmaf-pushb-ww-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_arabic_tv/pc_hd_abr_v2.mpd","type":"dash","satelliteGroup":"nilesat","frequency":"11766 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11766-19","name":"Alwatania TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11766 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11766-20","name":"Libya Sport TV 1","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11766 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-21","name":"Al-Nahar TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-22","name":"Al-Nahar Drama","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-23","name":"5 Movies","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-24","name":"CBC Sofra","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-25","name":"CBC Drama","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-26","name":"Extra News","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-27","name":"Alhayah Mosalsalat","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-28","name":"Space Toon Arabic","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-29","name":"Mix TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-30","name":"Hya TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11785-31","name":"Alsharqiya TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11785 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11823-32","name":"Palestine TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11823 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11823-33","name":"Modern MTI","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11823 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11823-34","name":"Egyptian TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11823 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11823-35","name":"MBC Masr 2","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11823 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11862-36","name":"On E","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11862 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11862-37","name":"On E (SD)","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11862 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11862-38","name":"On Drama","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11862 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11862-39","name":"Egypt Quran Kareem","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11862 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11977-40","name":"On Sport","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11977 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11977-41","name":"On Sport Max","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11977 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11977-42","name":"On Sport Plus","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"11977 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-11977-43","name":"Sky News Arabia","logo":"","group":"قنوات فضائية","epg":"","url":"https://stream.skynewsarabia.com/hls/sna.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"11977 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"","alternates":["https://live-stream.skynewsarabia.com/c-horizontal-channel/horizontal-stream/index.m3u8"]},{"id":"ns-11977-44","name":"Sky News Arabia HD","logo":"","group":"قنوات فضائية","epg":"","url":"https://stream.skynewsarabia.com/hls/sna.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"11977 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"","alternates":["https://live-stream.skynewsarabia.com/c-horizontal-channel/horizontal-stream/index.m3u8"]},{"id":"ns-12015-45","name":"Al Kahera Wal Nas 2","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12015-46","name":"CGTN","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12015-47","name":"Sahar Kurdish","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12015-48","name":"Libya Alrasmia Channel","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12015-49","name":"MBC Masr","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12015-50","name":"Hadhramaut TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12015-51","name":"2M TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12015-52","name":"Aden TV 64","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12015-53","name":"CGTN Arabic","logo":"","group":"قنوات فضائية","epg":"","url":"https://arabic-livews.cgtn.com/hls/LSveq57bErWLinBnxosqjisZ220802LSTefTAS9zc9mpU08y3np9TH220802cd/playlist.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"https://arabic.cgtn.com/"},{"id":"ns-12015-54","name":"Al Shams Drama","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12015 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-55","name":"Taqwa Rawhaniat","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-56","name":"Alaraby TV","logo":"","group":"قنوات فضائية","epg":"","url":"https://alarabyta.cdn.octivid.com/alaraby/smil:alaraby.stream.smil/chunklist.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"https://www.alaraby.com/live-stream"},{"id":"ns-12034-57","name":"Beity TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-58","name":"Cima Channel","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-59","name":"Alaraby TV 2","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-60","name":"Althania TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-61","name":"North Africa TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-62","name":"Jordan Sports Channel","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-63","name":"Iraq Now","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-64","name":"A Konoz Alhayat","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12034-65","name":"RT Arabic","logo":"","group":"قنوات فضائية","epg":"","url":"https://rt-arb.rttv.com/dvr/rtarab/playlist.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"","alternates":["https://rt-arb.rttv.com/live/rtarab/playlist.m3u8"]},{"id":"ns-12034-66","name":"Alsouriya TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12034 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12092-67","name":"DMC","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12092 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12092-68","name":"DMC (SD)","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12092 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12092-69","name":"CBC (Egypt)","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12092 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12092-70","name":"Zamalek TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12092 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12092-71","name":"DMC Drama","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12092 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12092-72","name":"Extra Live","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12092 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12092-73","name":"DMC Masrayehat test card","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12092 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12207-74","name":"BBC News Arabic","logo":"","group":"قنوات فضائية","epg":"","url":"https://vs-cmaf-pushb-ww-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_arabic_tv/pc_hd_abr_v2.mpd","type":"dash","satelliteGroup":"nilesat","frequency":"12207 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12207-75","name":"Alhayah","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12207 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12207-76","name":"France 24 Arabic","logo":"","group":"قنوات فضائية","epg":"","url":"https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"12207 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"https://www.france24.com/ar/"},{"id":"ns-12207-77","name":"Alhayah HD","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12207 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12207-78","name":"Al Aoula Inter","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12207 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12207-79","name":"A TV (Lebanon)","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12207 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12207-80","name":"Alalam Syria Channel","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12207 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12207-81","name":"Alsahraa TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12207 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12207-82","name":"Madrasetna 3","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12207 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12226-83","name":"Rotana Music","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12226 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12226-84","name":"Rotana Clip","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12226 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12226-85","name":"Rotana Khalejia","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12226 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12226-86","name":"Rotana Classic","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12226 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12226-87","name":"Rotana Drama","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12226 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12226-88","name":"Rotana Cinema Egypt","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12226 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12226-89","name":"Rotana Cinema Saudi Arabia","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12226 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12226-90","name":"LBC (Saudi Arabia)","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12226 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12226-91","name":"Alresalah TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12226 MHz · H · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-92","name":"Saudi TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-93","name":"Thikrayat TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-94","name":"SBC","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-95","name":"Ekhbariya TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-96","name":"Saudia Alaan TV","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-97","name":"Quran TV (Saudi Arabia)","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-98","name":"Sunna TV (Saudi Arabia)","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-99","name":"KSA Sport 1","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-100","name":"KSA Sport 2","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-101","name":"KSA Sport 3","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"ns-12284-102","name":"KSA Sport 4","logo":"","group":"قنوات فضائية","epg":"","url":"","type":"directory","satelliteGroup":"nilesat","frequency":"12284 MHz · V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":""},{"id":"f24-nilesat","name":"فرانس 24 العربية","logo":"","group":"قنوات فضائية","epg":"","url":"https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"12207 MHz · عمودي V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · قناة مجانية بحسب دليل الترددات","site":"https://www.france24.com/ar/live"},{"id":"sky-nilesat","name":"سكاي نيوز عربية","logo":"","group":"قنوات فضائية","epg":"","url":"https://stream.skynewsarabia.com/hls/sna.m3u8","type":"hls","satelliteGroup":"nilesat","frequency":"11977 MHz · عمودي V · SR 27500 · FEC 5/6","proof":"نايل سات 201 · 7° غرباً · مرجع LyngSat (31-08-2026)","site":"https://www.skynewsarabia.com/live","alternates":["https://live-stream.skynewsarabia.com/c-horizontal-channel/horizontal-stream/index.m3u8"]},{"id":"f24-badr","name":"فرانس 24 العربية","logo":"","group":"قنوات فضائية","epg":"","url":"https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8","type":"hls","satelliteGroup":"arabsat","frequency":"11996 MHz · أفقي H · DVB-S · 27500 · FEC 3/4","proof":"Badr 8 · 26°E · Clear","site":"https://www.france24.com/ar/live"},{"id":"bbc-badr","name":"BBC News عربي","logo":"","group":"قنوات فضائية","epg":"","url":"https://vs-hls-pushb-ww.live.cf.md.bbci.co.uk/x=4/i=urn:bbc:pips:service:bbc_arabic_tv/pc_hd_abr_v2.m3u8","type":"hls","satelliteGroup":"arabsat","frequency":"11996 MHz · أفقي H · DVB-S · 27500 · FEC 3/4","proof":"Badr 8 · 26°E · Clear","site":"https://www.bbc.com/arabic"},{"id":"sky-badr","name":"سكاي نيوز عربية","logo":"","group":"قنوات فضائية","epg":"","url":"https://stream.skynewsarabia.com/hls/sna.m3u8","type":"hls","satelliteGroup":"arabsat","frequency":"11996 MHz · أفقي H · DVB-S · 27500 · FEC 3/4","proof":"Badr 8 · 26°E · Clear","site":"https://www.skynewsarabia.com/live","alternates":["https://live-stream.skynewsarabia.com/c-horizontal-channel/horizontal-stream/index.m3u8"]},{"id":"eu-hotbird-qatar","satelliteGroup":"europe","satellite":"Hot Bird 13G · 13°E","name":"Qatar TV HD","frequency":"11565.6 MHz · أفقي H · SR 29900 · FEC 3/4","proof":"Hot Bird 13G · 13° شرقاً · Clear · KingOfSat (تحديث 18-06-2026)","type":"directory","url":"","site":"https://en.kingofsat.tv/tv-13.0E"},{"id":"eu-hotbird-trtarabi","satelliteGroup":"europe","satellite":"Hot Bird 13G · 13°E","name":"TRT Arabi HD","frequency":"11565.6 MHz · أفقي H · SR 29900 · FEC 3/4","proof":"Hot Bird 13G · 13° شرقاً · Clear · KingOfSat (تحديث 18-06-2026)","type":"hls","url":"https://tv-trtarabi.medya.trt.com.tr/master.m3u8","site":"https://en.kingofsat.tv/tv-13.0E"},{"id":"eu-hotbird-trtworld","satelliteGroup":"europe","satellite":"Hot Bird 13G · 13°E","name":"TRT World HD","frequency":"11565.6 MHz · أفقي H · SR 29900 · FEC 3/4","proof":"Hot Bird 13G · 13° شرقاً · Clear · KingOfSat (تحديث 18-06-2026)","type":"directory","url":"","site":"https://en.kingofsat.tv/tv-13.0E"},{"id":"eu-hotbird-bahrain","satelliteGroup":"europe","satellite":"Hot Bird 13G · 13°E","name":"Bahrain TV","frequency":"11565.6 MHz · أفقي H · SR 29900 · FEC 3/4","proof":"Hot Bird 13G · 13° شرقاً · Clear · KingOfSat (تحديث 18-06-2026)","type":"directory","url":"","site":"https://en.kingofsat.tv/tv-13.0E"},{"id":"eu-hotbird-france24","satelliteGroup":"europe","satellite":"Hot Bird 13G · 13°E","name":"France 24 English HD","frequency":"11565.6 MHz · أفقي H · SR 29900 · FEC 3/4","proof":"Hot Bird 13G · 13° شرقاً · Clear · KingOfSat (تحديث 18-06-2026)","type":"hls","url":"https://live.france24.com/hls/live/2037218-b/F24_EN_HI_HLS/master_5000.m3u8","site":"https://en.kingofsat.tv/tv-13.0E","alternates":["https://live.france24.com/hls/live/2037218/F24_EN_HI_HLS/master_2300.m3u8"]},{"id":"eu-hotbird-telesur","satelliteGroup":"europe","satellite":"Hot Bird 13G · 13°E","name":"Telesur HD","frequency":"11727.3 MHz · عمودي V · SR 29900 · FEC 3/4","proof":"Hot Bird 13G · 13° شرقاً · Clear · KingOfSat","type":"directory","url":"","site":"https://en.kingofsat.tv/tv-13.0E"},{"id":"eu-hotbird-tve","satelliteGroup":"europe","satellite":"Hot Bird 13G · 13°E","name":"TVE Internacional HD","frequency":"11727.3 MHz · عمودي V · SR 29900 · FEC 3/4","proof":"Hot Bird 13G · 13° شرقاً · Clear · KingOfSat","type":"directory","url":"","site":"https://en.kingofsat.tv/tv-13.0E"},{"id":"eu-hotbird-24horas","satelliteGroup":"europe","satellite":"Hot Bird 13G · 13°E","name":"24 Horas HD","frequency":"11727.3 MHz · عمودي V · SR 29900 · FEC 3/4","proof":"Hot Bird 13G · 13° شرقاً · Clear · KingOfSat","type":"directory","url":"","site":"https://en.kingofsat.tv/tv-13.0E"},{"id":"eu-hotbird-rudaw","satelliteGroup":"europe","satellite":"Hot Bird 13F · 13°E","name":"Rudaw HD","frequency":"12519.7 MHz · عمودي V · SR 27500 · FEC 2/3","proof":"Hot Bird 13F · 13° شرقاً · Clear · KingOfSat (تحديث 03-12-2026)","type":"directory","url":"","site":"https://en.kingofsat.tv/tv-13.0E"},{"id":"eu-astra-cnbc","satelliteGroup":"europe","satellite":"Astra 1P · 19.2°E","name":"CNBC Europe","frequency":"11377 MHz · عمودي V · SR 22000","proof":"Astra 19.2° شرقاً · مجاني · قائمة Astra الرسمية (13-10-2026)","type":"directory","url":"","site":"https://astra.de/"},{"id":"eu-astra-cnn","satelliteGroup":"europe","satellite":"Astra 1P · 19.2°E","name":"CNN International Europe","frequency":"11739 MHz · عمودي V · SR 27500","proof":"Astra 19.2° شرقاً · مجاني · قائمة Astra الرسمية (13-10-2026)","type":"directory","url":"","site":"https://astra.de/"},{"id":"eu-astra-ardalpha","satelliteGroup":"europe","satellite":"Astra 1P · 19.2°E","name":"ARD alpha HD","frequency":"11053 MHz · أفقي H · SR 22000","proof":"Astra 19.2° شرقاً · مجاني · قائمة Astra الرسمية (13-10-2026)","type":"directory","url":"","site":"https://astra.de/"},{"id":"eu-astra-arirang","satelliteGroup":"europe","satellite":"Astra 1P · 19.2°E","name":"Arirang World HD","frequency":"11538 MHz · عمودي V · SR 22000","proof":"Astra 19.2° شرقاً · مجاني · قائمة Astra الرسمية (13-10-2026)","type":"directory","url":"","site":"https://astra.de/"},{"id":"eu-astra-arte","satelliteGroup":"europe","satellite":"Astra 1P · 19.2°E","name":"ARTE Deutsch HD","frequency":"11494 MHz · أفقي H · SR 22000","proof":"Astra 19.2° شرقاً · مجاني · قائمة Astra الرسمية (13-10-2026)","type":"directory","url":"","site":"https://astra.de/"},{"id":"online-al-jazeera-ar","name":"Al Jazeera العربية","group":"قنوات إنترنت مجانية","url":"https://live-hls-web-aja.getaj.net/AJA/index.m3u8","type":"hls","satelliteGroup":"internet","frequency":"بث إنترنت مباشر","proof":"قائمة Free-TV العامة للقنوات العربية","site":"https://www.aljazeera.net/live"},{"id":"online-dw-ar","name":"DW العربية","group":"قنوات إنترنت مجانية","url":"https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/index.m3u8","type":"hls","satelliteGroup":"internet","frequency":"بث إنترنت مباشر","proof":"قائمة Free-TV العامة للقنوات العربية","site":"https://www.dw.com/ar/live-tv/s-100825"},{"id":"online-syria-tv","name":"Syria TV","group":"قنوات إنترنت مجانية","url":"https://live.kwikmotion.com/syriatvlive/syriatv.smil/playlist_dvr.m3u8","type":"hls","satelliteGroup":"internet","frequency":"بث إنترنت مباشر","proof":"قائمة IPTV عامة","site":"https://syria.tv/"},{"id":"online-spacetoon","name":"Spacetoon Arabic","group":"قنوات إنترنت مجانية","url":"https://live-uae-next.spacetoongo.com/ST_MENA_NEXT/hls/r9p2hjipmw2kl.m3u8","type":"hls","satelliteGroup":"internet","frequency":"بث إنترنت مباشر","proof":"قائمة IPTV عامة","site":"https://spacetoon.com/"},{"id":"online-trt-ar","name":"TRT Arabi","group":"قنوات إنترنت مجانية","url":"https://tv-trtarabi.medya.trt.com.tr/master.m3u8","type":"hls","satelliteGroup":"internet","frequency":"بث إنترنت مباشر","proof":"قائمة IPTV عامة","site":"https://www.trtarabi.com/"},{"id":"online-france24-en","name":"France 24 English","group":"قنوات إنترنت مجانية","url":"https://live.france24.com/hls/live/2037218-b/F24_EN_HI_HLS/master_5000.m3u8","type":"hls","satelliteGroup":"internet","frequency":"بث إنترنت مباشر","proof":"قائمة IPTV عامة","site":"https://www.france24.com/en/live"}];
let selectedSatellite='nilesat',channelStates={};
const $=id=>root.querySelector('#'+id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const QUALITY_PREFS='sharaf_tv_quality_prefs_v216';let tvQualityPrefs=read(QUALITY_PREFS,{dataSaver:false,channels:{}});if(!tvQualityPrefs||typeof tvQualityPrefs!=='object')tvQualityPrefs={dataSaver:false,channels:{}};function saveQualityPrefs(){save(QUALITY_PREFS,tvQualityPrefs)}function formatData(bytes){const mb=bytes/1048576;return mb>=1024?(mb/1024).toFixed(2)+' GB':mb.toFixed(1)+' MB'}function updateNetworkStats(){const node=$('stv2-network-stats');if(!node)return;const downlink=Number(navigator.connection?.downlink||0),speed=downlink?downlink.toFixed(1)+' Mbps':'غير متاحة';node.textContent='السرعة: '+speed+' · الاستهلاك: '+formatData(tvDownloadedBytes)}function applyHlsDataPolicy(){if(!hls||!Array.isArray(hls.levels)||!hls.levels.length)return;const eligible=hls.levels.map((level,index)=>({level,index})).filter(x=>Number(x.level.height||0)<=480);if(tvQualityPrefs.dataSaver){const cap=eligible.length?eligible[eligible.length-1].index:0;hls.autoLevelCapping=cap;hls.currentLevel=-1;Array.from($('stv2-quality').options).forEach((o,i)=>{if(i>0){const level=hls.levels[Number(o.value)];o.hidden=!!level&&Number(level.height||0)>480}});$('stv2-player-status').textContent='توفير البيانات نشط: سقف الجودة '+(hls.levels[cap]?.height||'منخفض')+'p'}else{hls.autoLevelCapping=-1;hls.currentLevel=-1;Array.from($('stv2-quality').options).forEach(o=>o.hidden=false)}}function restoreChannelQuality(){if(!hls||!currentChannel)return;if(tvQualityPrefs.dataSaver){applyHlsDataPolicy();return}const saved=tvQualityPrefs.channels?.[currentChannel.id];if(Number.isInteger(saved)&&saved>=0&&saved<hls.levels.length){hls.autoLevelCapping=-1;hls.currentLevel=saved;$('stv2-quality').value=String(saved)}}function saveChannelQuality(value){if(!currentChannel)return;tvQualityPrefs.channels=tvQualityPrefs.channels||{};tvQualityPrefs.channels[currentChannel.id]=Number(value);saveQualityPrefs()}
function cleanUrl(raw){try{const u=new URL(String(raw||'').trim());return /^https?:$/.test(u.protocol)?u.href:''}catch{return ''}}
function id(){return 'pl-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7)}
function status(msg,bad){const n=$('stv2-status');if(n){n.textContent=msg;n.classList.toggle('is-error',!!bad)}}
function safeImage(url){const u=cleanUrl(url);return u?u:''}
function renderShell(){
root.innerHTML=[
'<div class="stv2-app stv2-redesign">',
'<header class="stv2-header"><div class="stv2-header-copy"><span class="stv2-eyebrow">SHARAF TV · LIVE PLAYER</span><h2>تلفزيون شرف</h2><p>قنواتك ومصادرك في مشغل واحد</p><span class="stv2-header-live"><i></i> دليل القنوات والمصادر</span></div><div class="stv2-header-mark">شرف<br><small>TV</small></div><span class="stv2-header-orbit stv2-orbit-one"></span><span class="stv2-header-orbit stv2-orbit-two"></span></header>',
'<section class="stv2-source-box stv2-source-hub"><div class="stv2-quick-actions" role="group" aria-label="إضافة قوائم القنوات"><button class="stv2-quick-action stv2-action-iptv" type="button" data-source-action="xtream"><span class="stv2-action-icon">▣</span><strong>بيانات IPTV</strong><small>الخادم واسم المستخدم</small></button><button class="stv2-quick-action stv2-action-file" type="button" data-source-action="file"><span class="stv2-action-icon">⇧</span><strong>استيراد M3U</strong><small>من ملفات الجهاز</small></button><button class="stv2-quick-action stv2-action-link" type="button" data-source-action="m3u"><span class="stv2-action-icon">↗</span><strong>رابط M3U</strong><small>إضافة رابط مباشر</small></button><button class="stv2-quick-action stv2-action-manage" type="button" data-source-action="manage"><span class="stv2-action-icon">☆</span><strong>قوائمي</strong><small>إدارة القوائم</small></button></div><div class="stv2-section-head stv2-source-legacy-head"><div><h3>إعداد مصادر القنوات</h3><p>إدارة روابط M3U وملفات القنوات وXtream Codes</p></div><button id="stv2-toggle-source" type="button">إظهار المصادر ＋</button></div>',
'<div id="stv2-source-panel" hidden><div class="stv2-source-tabs"><button class="active" data-source="m3u">رابط M3U</button><button data-source="file">ملف M3U</button><button data-source="xtream">Xtream Codes</button></div>',
'<div class="stv2-source-form" data-source-panel="m3u"><h4>استخدم اشتراكك أو رابط قائمة M3U</h4><label>اسم القائمة (اختياري)<input id="stv2-m3u-name" placeholder="قنواتي"></label><label>رابط قائمة M3U / M3U8<input id="stv2-m3u-url" type="url" inputmode="url" placeholder="https://provider.example/playlist.m3u"></label><div class="stv2-source-actions"><button id="stv2-add-m3u" class="stv2-primary" type="button">إضافة وتشغيل القائمة</button><button id="stv2-download-m3u" type="button">تنزيل ملف M3U للجهاز</button></div><small>يمكنك إضافة رابط مزود IPTV أو تنزيل ملف القائمة للاحتفاظ به واستخدامه لاحقاً.</small></div>',
'<div class="stv2-source-form" data-source-panel="file" hidden><h4>اختر قائمة محفوظة على هاتفك</h4><label>اسم القائمة (اختياري)<input id="stv2-file-name" placeholder="قنوات من ملف"></label><label class="stv2-file-pick">استعراض ملفات الجهاز واختيار M3U / M3U8<input id="stv2-file" type="file" multiple accept=".m3u,.m3u8,audio/x-mpegurl,application/vnd.apple.mpegurl,text/plain"></label><button id="stv2-add-file" class="stv2-primary" type="button">استيراد وتشغيل الملف</button><small>اختر ملفاً سبق تنزيله من مزود IPTV أو استلمه عبر واتساب أو البريد أو مدير الملفات.</small></div>',
'<div class="stv2-source-form" data-source-panel="xtream" hidden><label>اسم القائمة (اختياري)<input id="stv2-x-name" placeholder="اشتراكي"></label><label>عنوان الخادم<input id="stv2-x-server" type="url" inputmode="url" placeholder="http://server:port"></label><div class="stv2-two-fields"><label>اسم المستخدم<input id="stv2-x-user" autocomplete="username"></label><label>كلمة المرور<input id="stv2-x-pass" type="password" autocomplete="current-password"></label></div><label class="stv2-check"><input id="stv2-x-save" type="checkbox"> حفظ بيانات الدخول على هذا الجهاز</label><button id="stv2-add-xtream" class="stv2-primary" type="button">اتصال وجلب القنوات</button><small>لا ترسل بيانات اشتراكك إلى أي جهة أخرى. عند عدم تفعيل الحفظ تبقى بيانات الدخول في الذاكرة لهذه الجلسة فقط.</small></div>',
'<div class="stv2-source-form stv2-epg-import"><h4>دليل البرامج الإلكتروني EPG</h4><label>رابط XMLTV<input id="stv2-epg-url" type="url" inputmode="url" placeholder="https://example.org/guide.xml"></label><button id="stv2-load-epg" class="stv2-primary" type="button">تحميل دليل البرامج</button><label>أو استيراد ملف XMLTV<input id="stv2-epg-file" type="file" accept=".xml,.xmltv,.gz,text/xml,application/xml"></label><button id="stv2-epg-file-load" type="button">استيراد ملف EPG</button></div><div class="stv2-backup-tools"><button id="stv2-export-backup" type="button">تصدير نسخة احتياطية</button><label>استعادة نسخة<input id="stv2-import-backup" type="file" accept="application/json,.json"></label></div><p class="stv2-privacy-note">تعمل القوائم بحسب صلاحية اشتراكك ومصدر البث. بعض الخوادم تمنع الاتصال من المتصفح عبر CORS؛ عندها جرّب ملف M3U أو اطلب من مزودك السماح بالوصول من تطبيق الويب.</p></div></section>',
'<section class="stv2-player-card" id="stv2-player-card"><div class="stv2-player-top"><span class="stv2-live-dot"></span><span id="stv2-playing-label">اختر قناة لبدء المشاهدة</span><button id="stv2-stop" type="button">إيقاف</button></div><div class="stv2-video-wrap"><video id="stv2-video" controls playsinline webkit-playsinline preload="none"></video><div id="stv2-player-empty" class="stv2-player-empty"><span>▶</span><strong>نافذة تلفزيون شرف</strong><small>اضغط على أي قناة لتشغيلها هنا</small></div></div><div class="stv2-player-tools"><span id="stv2-player-status">المشغل جاهز لاستقبال قائمة قنواتك</span><div class="stv2-player-actions"><button id="stv2-prev" type="button" title="القناة السابقة">السابق ◀</button><button id="stv2-next" type="button" title="القناة التالية">التالي ▶</button><label class="stv2-quality-label">الجودة<select id="stv2-quality" disabled><option value="-1">تلقائي</option></select></label><label class="stv2-quality-label">الترجمة<select id="stv2-subtitles" disabled><option value="-1">إيقاف</option></select></label><label class="stv2-data-saver-label"><input id="stv2-data-saver" type="checkbox"> توفير البيانات (حتى 480p)</label><span id="stv2-network-stats" class="stv2-network-stats">السرعة: — · الاستهلاك: 0 MB</span><button id="stv2-epg-toggle" type="button">دليل البرامج</button><button id="stv2-drawer-toggle" type="button">قائمة القنوات</button><button id="stv2-retry" type="button">إعادة المحاولة</button><button id="stv2-share" type="button">مشاركة</button><button id="stv2-fullscreen" type="button">ملء الشاشة ⛶</button><button id="stv2-screenshot" type="button">📷 التقاط صورة</button><label class="stv2-quality-label">أبعاد الصورة<select id="stv2-fit"><option value="contain">ملاءمة</option><option value="cover">ملء</option><option value="fill">تمديد</option></select></label><button id="stv2-zoom-in" type="button">تكبير ＋</button><button id="stv2-zoom-out" type="button">تصغير −</button><label class="stv2-quality-label">مسار الصوت<select id="stv2-audio-track"><option value="-1">تلقائي / غير متاح</option></select></label><label class="stv2-quality-label">إيقاف تلقائي<select id="stv2-sleep"><option value="0">إيقاف المؤقت</option><option value="15">15 دقيقة</option><option value="30">30 دقيقة</option><option value="60">60 دقيقة</option><option value="90">90 دقيقة</option></select></label><button id="stv2-pip" type="button">نافذة عائمة</button><button id="stv2-last-channel" type="button">آخر قناة</button><button id="stv2-favorite-current" type="button" disabled>☆ أضف للمفضلة</button></div></div><div id="stv2-epg-panel" class="stv2-epg-panel" hidden><strong>دليل البرامج</strong><div id="stv2-epg-content">حمّل ملف EPG لعرض البرامج الحالية والقادمة.</div></div><div id="stv2-shot-preview" class="stv2-shot-preview" hidden role="dialog" aria-modal="true" aria-label="معاينة لقطة البث"><div class="stv2-shot-card"><strong>معاينة الصورة الملتقطة</strong><img id="stv2-shot-image" alt="لقطة من البث"/><div class="stv2-shot-actions"><button id="stv2-shot-save" type="button">حفظ الصورة</button><button id="stv2-shot-share" type="button">مشاركة الصورة</button><button id="stv2-shot-close" type="button">إغلاق</button></div></div></div><aside id="stv2-player-drawer" class="stv2-player-drawer" hidden><div class="stv2-drawer-head"><strong>اختر قناة للمشاهدة</strong><button id="stv2-drawer-close" type="button">إغلاق</button></div><div id="stv2-player-channel-list" class="stv2-drawer-list"></div></aside></section>',
'<div id="stv2-status" class="stv2-status" role="status">اختر قمراً ثم قناة. ستظهر حالة محاولة التشغيل بجانب اسم القناة.</div>',
'<nav class="stv2-tabs" aria-label="قوائم تلفزيون شرف"><button class="active" data-tab="world">🌐 المكتبة العالمية</button><button data-tab="channels">▣ كل القنوات</button><button data-tab="favorites">★ المفضلة</button><button data-tab="recent">◷ شوهدت مؤخراً</button><button data-tab="free">◉ القنوات العربية</button><button data-tab="directory">📡 دليل الترددات</button></nav>',
'<section class="stv2-satellites"><div class="stv2-sat-title"><span>دليل الأقمار والترددات</span><small>تصفّح القنوات حسب القمر، مع إبقاء القنوات الأوروبية ضمن الدليل العالمي</small></div><div class="stv2-sat-grid"><button class="active" type="button" data-satellite="nilesat"><b>◉</b><strong>نايل سات</strong><small>NILESAT</small></button><button type="button" data-satellite="arabsat"><b>◉</b><strong>عرب سات</strong><small>ARABSAT</small></button><button type="button" data-satellite="world"><b>✧</b><strong>الدليل العالمي</strong><small>WORLD</small></button></div></section>',
'<section class="stv2-channel-area"><div class="stv2-section-head"><div><h3 id="stv2-list-title">قنوات نايل سات</h3><p id="stv2-count">دليل القنوات</p></div><button id="stv2-refresh" type="button">↻ تحديث</button></div>',
'<div class="stv2-filter-row"><div class="stv2-search-wrap"><input id="stv2-search" type="search" placeholder="ابحث عن قناة أو دولة أو لغة..." autocomplete="off"><button id="stv2-voice-search" type="button" aria-label="البحث الصوتي">🎙</button></div><select id="stv2-group" aria-label="تصنيف القنوات"><option value="الكل">كل التصنيفات</option></select></div>',
'<button id="stv2-countries-toggle" class="stv2-countries-toggle" type="button">🌍 تصفح القنوات حسب الدولة</button><section id="stv2-country-browser" class="stv2-country-browser" hidden><div class="stv2-country-browser-head"><strong>اختر الدولة لعرض قنواتها المتاحة</strong><button id="stv2-countries-close" type="button">إغلاق</button></div><input id="stv2-country-search" type="search" placeholder="ابحث عن دولة…" autocomplete="off"><div id="stv2-country-grid" class="stv2-country-grid"></div></section>',
'<div class="stv2-country-row"><select id="stv2-country" aria-label="تصفية حسب الدولة"><option value="الكل">كل الدول</option></select><select id="stv2-language" aria-label="تصفية حسب اللغة"><option value="الكل">كل اللغات</option></select></div>',
'<div class="stv2-view-mode" role="group" aria-label="نوع القائمة"><button type="button" class="active" data-view-mode="watchable">▶ قنوات لها بث</button><button type="button" data-view-mode="directory">▣ دليل الترددات فقط</button></div>',
'<div id="stv2-groups" class="stv2-group-chips"></div><div id="stv2-channel-list" class="stv2-channel-list"><div class="stv2-empty">يجري تجهيز دليل القنوات...</div></div></section>',
'<section class="stv2-manage"><div class="stv2-section-head"><div><h3>قوائمك المحفوظة</h3><p>تبديل القوائم أو حذف قائمة من هذا الجهاز</p></div></div><div id="stv2-playlist-list" class="stv2-playlist-list"></div></section>',
'<footer class="stv2-footer">تلفزيون شرف مستقل عن سينما شرف · تبقى مصادر القنوات وحقوق استخدامها مسؤولية مزودها</footer>',
'</div>'
].join('');
}
function parseM3U(text){
const lines=String(text||'').replace(/^\uFEFF/,'').split(/\r?\n/),out=[];
let meta=null,base='',pendingGroup='';
const attrsOf=raw=>{const result={};const re=/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s,]*))/g;let m;while((m=re.exec(raw)))result[m[1].toLowerCase()]=m[2]??m[3]??m[4]??'';return result};
for(const raw of lines){
 const line=raw.trim();if(!line)continue;
 if(line.startsWith('#EXTM3U')){const a=attrsOf(line.slice(7));base=a['x-tvg-url']||a.url||base;continue}
 if(line.startsWith('#EXTINF')){
  const comma=line.indexOf(','),head=comma>=0?line.slice(8,comma):line.slice(8),a=attrsOf(head),name=comma>=0?line.slice(comma+1).trim():'';
  meta={name:name||a['tvg-name']||'قناة بدون اسم',logo:a['tvg-logo']||a.logo||'',group:a['group-title']||pendingGroup||'عام',epg:a['tvg-id']||'',tvgName:a['tvg-name']||'',country:a['tvg-country']||'',language:a['tvg-language']||'',referrer:'',userAgent:''};pendingGroup='';continue;
 }
 if(line.startsWith('#EXTVLCOPT:')){const opt=line.slice(11),eq=opt.indexOf('=');if(meta&&eq>0){const key=opt.slice(0,eq).trim().toLowerCase(),value=opt.slice(eq+1).trim();if(key==='http-referrer'||key==='http-referer')meta.referrer=value;else if(key==='http-user-agent')meta.userAgent=value;}continue;}
 if(line.startsWith('#EXTGRP:')){pendingGroup=line.slice(8).trim()||pendingGroup;if(meta&&!meta.group)meta.group=pendingGroup;continue}
 if(line.startsWith('#')||!meta)continue;
 let url=line;if(!/^https?:\/\//i.test(url)&&base){try{url=new URL(url,base).href}catch{}}
 const safe=cleanUrl(url);
 if(safe){const type=/\.m3u8(?:$|[?#])/i.test(safe)?'hls':/\.mpd(?:$|[?#])/i.test(safe)?'dash':/\.ts(?:$|[?#])/i.test(safe)?'mpegts':'direct';out.push({...meta,url:safe,type})}
 meta=null;
}
return out;
}
function normalizeChannels(items,sourceId){return (items||[]).map((c,i)=>{const url=cleanUrl(c.url||c.stream_url||c.direct_source||c.source||'');const type=c.type||(/\.m3u8(?:$|[?#])/i.test(url)?'hls':/\.mpd(?:$|[?#])/i.test(url)?'dash':/\.ts(?:$|[?#])/i.test(url)?'mpegts':'direct');return {id:String(c.stream_id||c.id||sourceId+'-'+i),name:c.name||c.title||'قناة '+(i+1),logo:safeImage(c.stream_icon||c.logo||c.tvgLogo||c.tvg_logo),group:c.category_name||c.group||c.group_title||'عام',epg:c.epg||c.epg_channel_id||c.epg_id||c.tvg_id||'',country:c.country||c.tvg_country||'',language:c.language||c.tvg_language||'',referrer:c.referrer||c.http_referrer||'',userAgent:c.userAgent||c.user_agent||c.http_user_agent||'',requiresHeaders:!!(c.userAgent||c.user_agent||c.http_user_agent||c.referrer||c.http_referrer),sourceList:c.sourceList||'',alternates:Array.isArray(c.alternates)?c.alternates:[],verified:!!c.verified,arabicPriority:Number(c.arabicPriority)||0,url,type}}).filter(c=>c.url)}
function currentPlaylist(){return playlists.find(p=>p.id===activePlaylist)||null}
function loadPlaylist(p){channelRenderLimit=80;activePlaylist=p.id;channels=p.channels||[];activeGroup='الكل';activeCountry='الكل';activeLanguage='الكل';$('stv2-search').value='';$('stv2-country-browser').hidden=true;renderChannels();renderPlaylists();$('stv2-list-title').textContent=p.name||'قنواتك';status('تم تحميل '+channels.length+' قناة من القائمة: '+(p.name||'قائمة IPTV'))}
function addPlaylist(p){if(!p.channels?.length){status('لم نعثر على قنوات صالحة في القائمة. تحقق من الرابط أو الملف.',true);return}playlists=playlists.filter(x=>x.id!==p.id);playlists.unshift(p);save(STORE,playlists);loadPlaylist(p);$('stv2-source-panel').hidden=true}
function arabicGroup(value){const map={'News':'أخبار','Education':'تعليم','Animation':'رسوم متحركة','Kids':'أطفال','General':'عام','Culture':'ثقافة','Sports':'رياضة','Movies':'أفلام','Music':'موسيقى','Documentary':'وثائقي','Entertainment':'ترفيه','Lifestyle':'أسلوب حياة','Religious':'ديني','Business':'أعمال','Travel':'سفر','Science':'علوم','Cooking':'طبخ','Family':'عائلي','Series':'مسلسلات','Comedy':'كوميديا','Drama':'دراما','Public':'عامة','Classic':'كلاسيكية','Auto':'سيارات','Weather':'طقس','Outdoor':'رحلات','Relax':'استرخاء','Legislative':'تشريعية','Shop':'تسوق','Undefined':'غير مصنف'};return String(value||'عام').split(';').map(x=>map[x.trim()]||x.trim()).filter(Boolean).join(' · ')}
function countryLabel(value){const codes=String(value||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean);if(!codes.length)return '';try{const names=new Intl.DisplayNames(['ar'],{type:'region'});return codes.map(x=>names.of(x.toUpperCase())||x.toUpperCase()).join('، ')}catch{return codes.join('، ')}}
function countryFlag(code){const value=String(code||'').trim().toUpperCase();return /^[A-Z]{2}$/.test(value)?[...value].map(ch=>String.fromCodePoint(127397+ch.charCodeAt(0))).join(''):'🌐'}
function renderCountryBrowser(){const box=$('stv2-country-grid');if(!box)return;const q=($('stv2-country-search')?.value||'').trim().toLocaleLowerCase('ar');const counts=new Map();channels.forEach(c=>String(c.country||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean).forEach(code=>counts.set(code,(counts.get(code)||0)+1)));const entries=[...counts.entries()].map(([code,count])=>({code,count,label:countryLabel(code)||code})).sort((a,b)=>a.label.localeCompare(b.label,'ar'));const shown=entries.filter(x=>(x.label+' '+x.code).toLocaleLowerCase('ar').includes(q));box.innerHTML=shown.length?shown.map(x=>'<button type="button" class="stv2-country-card" data-country-pick="'+esc(x.code)+'"><span class="flag">'+countryFlag(x.code)+'</span><span class="meta"><strong>'+esc(x.label)+'</strong><small>'+x.count+' قناة متاحة في القائمة الحالية</small></span></button>').join(''):'<div class="stv2-country-browser-empty">'+(entries.length?'لا توجد دولة تطابق البحث.':'لا تتوفر بيانات دولة للقنوات الحالية. استخدم قائمة M3U تتضمن tvg-country أو بيانات الدولة من مزودك.')+'</div>'}
function chooseCountry(code){activeCountry=code;activeGroup='الكل';activeLanguage='الكل';channelRenderLimit=80;$('stv2-country').value=code;$('stv2-group').value='الكل';$('stv2-language').value='الكل';$('stv2-search').value='';$('stv2-country-browser').hidden=true;$('stv2-list-title').textContent='قنوات '+countryLabel(code);renderChannels();root.querySelector('.stv2-channel-area')?.scrollIntoView({behavior:'smooth',block:'start'});status('تم عرض القنوات المتاحة ضمن '+countryLabel(code)+'.')}
function getGroups(){return [...new Set(channels.map(c=>c.group||'عام'))].sort((a,b)=>a.localeCompare(b,'ar'))}
function syncCurrentFavoriteButton(){const b=$('stv2-favorite-current');if(!b)return;const active=!!currentChannel?.url&&favorites.includes(currentChannel.url);b.disabled=!currentChannel?.url;b.textContent=active?'★ إزالة من المفضلة':'☆ أضف للمفضلة';b.classList.toggle('active',active)}
function renderChannels(){
const query=($('stv2-search')?.value||'').trim().toLowerCase(),group=$('stv2-group')?.value||activeGroup,country=$('stv2-country')?.value||activeCountry,language=$('stv2-language')?.value||activeLanguage;
const groups=[...new Set(channels.map(c=>c.group||'عام'))].sort((a,b)=>a.localeCompare(b,'ar'));
$('stv2-group').innerHTML='<option value="الكل">كل التصنيفات</option>'+groups.map(g=>'<option value="'+esc(g)+'">'+esc(arabicGroup(g))+'</option>').join('');
$('stv2-group').value=groups.includes(group)?group:'الكل';
const countryCodes=[...new Set(channels.flatMap(c=>String(c.country||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean)))].sort();
$('stv2-country').innerHTML='<option value="الكل">كل الدول</option>'+countryCodes.map(code=>'<option value="'+esc(code)+'">'+esc(countryLabel(code))+'</option>').join('');
$('stv2-country').value=countryCodes.includes(country)?country:'الكل';
const languageCodes=[...new Set(channels.flatMap(c=>String(c.language||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean)))].sort();
$('stv2-language').innerHTML='<option value="الكل">كل اللغات</option>'+languageCodes.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
$('stv2-language').value=languageCodes.includes(language)?language:'الكل';
$('stv2-groups').innerHTML=['الكل',...groups.slice(0,18)].map(g=>'<button type="button" class="'+(g===$('stv2-group').value?'active':'')+'" data-group="'+esc(g)+'">'+esc(arabicGroup(g))+'</button>').join('');
const list=channels.filter(c=>(activeViewMode==='directory'?true:activeViewMode==='failed'?!!c.url&&failedUrls.includes(c.url):!!c.url&&!failedUrls.includes(c.url))&&(group==='الكل'||c.group===group)&&(country==='الكل'||String(c.country||'').split(/[;,]/).map(x=>x.trim()).includes(country))&&(language==='الكل'||String(c.language||'').split(/[;,]/).map(x=>x.trim()).includes(language))&&(!query||(c.name+' '+c.group+' '+(c.frequency||'')+' '+(c.satellite||'')+' '+(c.country||'')+' '+countryLabel(c.country)+' '+(c.language||'')).toLowerCase().includes(query))).sort((a,b)=>{const rank=c=>{const st=channelStates[c.id]||'idle';return st==='playing'?1000:(workingUrls.includes(c.url)||(c.alternates||[]).some(u=>workingUrls.includes(u)))?950:st==='testing'?900:st==='failed'?0:100+(Number(c.arabicPriority)||0)*100+(c.verified?25:0)};return rank(b)-rank(a)});
$('stv2-count').textContent=list.length+' من '+channels.length+' قناة';renderPlayerDrawer(list);
const visibleList=list.slice(0,channelRenderLimit);$('stv2-channel-list').innerHTML=list.length?visibleList.map(c=>{
const state=channelStates[c.id]||(failedUrls.includes(c.url)?'failed':'idle');
const stateText=state==='testing'?'جارٍ الاتصال':state==='playing'?'':state==='failed'?'تعذر التشغيل':c.url?(c.requiresHeaders?'يتطلب ترويسات خاصة · غير مختبر':'رابط متاح · غير مختبر'):c.type==='official'?'المصدر الرسمي عبر Shahid':'بيانات التردد فقط';
const stateClass=state==='playing'?'is-playing':state==='failed'?'is-failed':state==='testing'?'is-testing':c.url||c.type==='official'?'is-unverified':'is-directory';
const action=c.url?'<button class="stv2-play-icon" type="button" data-play="'+esc(c.id)+'" aria-label="تشغيل '+esc(c.name)+'">▶</button>':c.type==='official'&&c.site?'<a class="stv2-directory-link stv2-official-link" href="'+esc(c.site)+'" target="_blank" rel="noopener noreferrer">فتح عبر Shahid ↗</a>':'<a class="stv2-directory-link" href="'+esc(c.site||'https://en.kingofsat.tv/')+'" target="_blank" rel="noopener noreferrer">التردد ↗</a>';
return '<article class="stv2-channel" data-channel-card="'+esc(c.id)+'"><div class="stv2-channel-play"><span class="stv2-channel-logo">'+(c.logo?'<img loading="lazy" src="'+esc(c.logo)+'" alt="" onerror="this.onerror=null;this.parentNode.textContent=\'TV\'">':'<b>TV</b>')+'</span><span class="stv2-channel-info"><strong>'+esc(c.name)+'</strong><small>'+esc(c.frequency||[countryLabel(c.country),arabicGroup(c.group),c.language].filter(Boolean).join(' · ')||'قناة فضائية')+'</small><small class="stv2-channel-state '+stateClass+'" data-channel-state="'+esc(c.id)+'">'+stateText+'</small></span></div>'+action+'</article>'
}).join('')+(list.length>visibleList.length?'<button type="button" class="stv2-load-more" data-load-more>عرض '+Math.min(80,list.length-visibleList.length)+' قناة إضافية · المتبقي '+(list.length-visibleList.length)+'</button>':''):'<div class="stv2-empty">'+(selectedSatellite==='europe'?'لا توجد نتائج مطابقة ضمن الأقمار الأوروبية المختارة.':'لا توجد قنوات مسجلة لهذا القمر حالياً.')+'</div>';
}
function renderPlayerDrawer(list=channels){const box=$('stv2-player-channel-list');if(!box)return;const items=(list||[]).filter(c=>c.url).slice(0,200);box.innerHTML=items.length?items.map(c=>'<button type="button" class="stv2-drawer-item" data-play="'+esc(c.id)+'"><span>'+(c.logo?'<img loading="lazy" src="'+esc(c.logo)+'" alt="">':'TV')+'</span><strong>'+esc(c.name)+'</strong><small>'+(workingUrls.includes(c.url)||(c.alternates||[]).some(u=>workingUrls.includes(u))?'سبق التحقق من البث':'اضغط للتشغيل')+'</small></button>').join(''):'<div class="stv2-empty">لا توجد قنوات قابلة للتشغيل ضمن القائمة الحالية.</div>'}
function selectSatellite(id){
channelRenderLimit=80;selectedSatellite=id;activePlaylist='satellite-'+id;activeViewMode='watchable';activeCountry='الكل';activeGroup='الكل';$('stv2-search').value='';$('stv2-group').value='الكل';$('stv2-country').value='الكل';
root.querySelectorAll('[data-satellite]').forEach(x=>x.classList.toggle('active',x.dataset.satellite===id));
if(id==='world'){
channels=satelliteGuide.filter(c=>c.satelliteGroup==='nilesat'||c.satelliteGroup==='arabsat'||c.satelliteGroup==='europe'||c.satelliteGroup==='internet');
$('stv2-list-title').textContent='الدليل العالمي للقنوات الفضائية';
}else{
channels=satelliteGuide.filter(c=>c.satelliteGroup===id);
$('stv2-list-title').textContent=id==='nilesat'?'قنوات نايل سات':id==='arabsat'?'قنوات عرب سات':'قنوات الدليل العالمي';
}
renderChannels();
const playable=channels.filter(c=>c.url).length;
status('تم تحميل '+channels.length+' سجلاً لهذا الاختيار؛ '+playable+' قناة لها رابط بث إنترنت داخل المشغل. القنوات الأخرى تظهر كترددات فضائية فقط.');
}
function renderPlaylists(){
$('stv2-playlist-list').innerHTML=playlists.length?playlists.map(p=>'<div class="stv2-playlist"><button type="button" data-load-list="'+esc(p.id)+'"><strong>'+esc(p.name)+'</strong><small>'+p.channels.length+' قناة · '+esc(p.kind)+'</small></button><div class="stv2-playlist-actions"><button type="button" data-refresh-list="'+esc(p.id)+'">تحديث</button><button type="button" data-check-list="'+esc(p.id)+'">فحص</button><button type="button" data-export-list="'+esc(p.id)+'">تصدير</button><button type="button" data-rename-list="'+esc(p.id)+'">تسمية</button><button type="button" class="stv2-delete-list" data-delete-list="'+esc(p.id)+'">حذف</button></div></div>').join(''):'<div class="stv2-empty">لم تضف أي قائمة بعد.</div>';
}


function exportPlaylistFile(p){if(!p?.channels?.length){status('لا توجد قنوات لتصديرها.',true);return}const filename=(String(p.name||'Sharaf-IPTV').replace(/[^\\p{L}\\p{N}_-]+/gu,'-')||'Sharaf-IPTV')+'.m3u';downloadTextFile(filename,m3uFromChannels(p.channels));status('تم تصدير قائمة '+(p.name||'IPTV')+' إلى جهازك.')}
function renamePlaylist(p){if(!p)return;const value=prompt('اكتب اسماً جديداً للقائمة:',p.name||'قائمة IPTV');if(value===null)return;const name=value.trim();if(!name){status('اسم القائمة لا يمكن أن يكون فارغاً.',true);return}p.name=name;save(STORE,playlists);renderPlaylists();if(activePlaylist===p.id)$('stv2-list-title').textContent=name;status('تم تحديث اسم القائمة.')}
async function probeVideoStream(channel,timeoutMs=9500){
 const url=cleanUrl(channel?.url);if(!url||channel.requiresHeaders||channel.userAgent||channel.referrer)return false;
 const video=document.createElement('video');video.muted=true;video.autoplay=true;video.playsInline=true;video.preload='auto';video.setAttribute('playsinline','');video.style.cssText='position:fixed;width:2px;height:2px;left:-20px;bottom:0;opacity:.01;pointer-events:none';document.body.appendChild(video);
 let h=null,m=null,d=null,timer=null,poll=null,settled=false,lastTime=-1,progressAt=0;
 return await new Promise(resolve=>{
  const finish=ok=>{if(settled)return;settled=true;clearTimeout(timer);clearInterval(poll);try{if(h)h.destroy();if(m)m.destroy();if(d)d.reset();video.pause();video.removeAttribute('src');video.load();video.remove()}catch{}resolve(!!ok)};
  timer=setTimeout(()=>finish(false),timeoutMs);video.addEventListener('error',()=>finish(false),{once:true});
  poll=setInterval(()=>{if(video.videoWidth>0&&video.videoHeight>0&&video.readyState>=2){const now=Number(video.currentTime||0);if(now>0.15&&lastTime>=0&&now>lastTime+0.08)progressAt++;lastTime=now;if(progressAt>=2)finish(true)}},500);
  (async()=>{try{
   if(/\.m3u8(?:$|[?#])/i.test(url)){
    if(video.canPlayType('application/vnd.apple.mpegurl')){video.src=url;await video.play().catch(()=>{})}
    else{await ensureLibs('hls');if(!window.Hls||!Hls.isSupported())return finish(false);h=new Hls({enableWorker:true,lowLatencyMode:false,manifestLoadingTimeOut:7000,levelLoadingTimeOut:7000,fragLoadingTimeOut:7000,maxBufferLength:8});h.attachMedia(video);h.loadSource(url);h.on(Hls.Events.MANIFEST_PARSED,()=>video.play().catch(()=>{}));h.on(Hls.Events.ERROR,(_e,data)=>{if(data.fatal)finish(false)})}
   }else if(/\.mpd(?:$|[?#])/i.test(url)){await ensureLibs('dash');if(!window.dashjs)return finish(false);d=dashjs.MediaPlayer().create();d.initialize(video,url,true);d.on(dashjs.MediaPlayer.events.ERROR,()=>finish(false))}
   else if(/\.ts(?:$|[?#])/i.test(url)){await ensureLibs('mpegts');if(!window.mpegts||!mpegts.isSupported())return finish(false);m=mpegts.createPlayer({type:'mpegts',url,isLive:true},{enableWorker:true,enableStashBuffer:true,stashInitialSize:128});m.attachMediaElement(video);m.load();m.play().catch(()=>{})}
   else{video.src=url;await video.play().catch(()=>{})}
  }catch{finish(false)}})();
 });
}
async function checkPlaylistLinks(p){
 if(!p?.channels?.length)return;const candidates=p.channels.filter(c=>cleanUrl(c.url)).slice(0,40);
 if(!candidates.length){status('لا توجد روابط إنترنت لفحصها في هذه القائمة.',true);return}
 status('بدأ اختبار البث الفعلي والصورة للقنوات. قد يستغرق الفحص بعض الوقت…');
 let ok=0,bad=0,unknown=0,index=0;
 const workers=Array.from({length:Math.min(4,candidates.length)},async()=>{while(index<candidates.length){const c=candidates[index++];if(c.requiresHeaders||c.userAgent||c.referrer){unknown++;channelStates[c.id]='idle';continue}const good=await probeVideoStream(c);if(good){ok++;channelStates[c.id]='playing';failedUrls=failedUrls.filter(u=>u!==c.url);if(!workingUrls.includes(c.url))workingUrls=[c.url,...workingUrls].slice(0,1200)}else{bad++;channelStates[c.id]='failed';failedUrls=[...new Set([...failedUrls,c.url])].slice(-5000)}}});
 await Promise.all(workers);save('sharaf_tv_failed_urls_v222',failedUrls);save('sharaf_tv_working_urls_v210',workingUrls);renderChannels();
 status('نتيجة اختبار الفيديو الفعلي لـ '+p.name+': '+ok+' قناة اجتازت اختبار الصورة واستمرار الإطارات، '+bad+' قناة فشلت، و'+unknown+' قناة لم يمكن اختبارها لأنها تتطلب ترويسات خاصة. تم فحص أول '+candidates.length+' رابطاً فقط. لا تعني استجابة الخادم وحدها أن القناة تعمل.');
}
async function refreshSavedM3U(p){if(!p)return;if(p.kind!=='M3U URL'||!p.source){status('التحديث من داخل التطبيق متاح للقوائم المضافة برابط M3U فقط. ملفات الهاتف تتطلب إعادة اختيار الملف.',true);return}const url=cleanUrl(p.source);if(!url){status('رابط القائمة المحفوظ غير صالح.',true);return}status('جارٍ تحديث '+p.name+' من مصدرها…');try{const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);const parsed=parseM3U(await response.text()),normalized=normalizeChannels(parsed,p.id),unique=[...new Map(normalized.map(c=>[c.url,c])).values()];if(!unique.length)throw Error('لم يرجع المصدر قنوات صالحة');if(p.channels?.length>=12&&unique.length<Math.max(3,Math.floor(p.channels.length*.25))&&!confirm('أعاد المصدر '+unique.length+' قناة فقط بدلاً من '+p.channels.length+'. قد تكون القائمة غير مكتملة. هل تريد استبدال النسخة المحفوظة رغم ذلك؟')){status('أبقينا القائمة السابقة دون تغيير لأن التحديث بدا غير مكتمل.');return}p.channels=unique;p.updatedAt=Date.now();save(STORE,playlists);if(activePlaylist===p.id)loadPlaylist(p);else renderPlaylists();status('تم تحديث '+p.name+' بنجاح: '+unique.length+' قناة.')}catch(error){status('تعذر تحديث القائمة. قد يمنع المصدر CORS أو يكون الرابط غير متاح: '+error.message,true)}}
async function refreshSavedM3ULists(){const due=playlists.filter(p=>p.kind==='M3U URL'&&p.source&&Date.now()-Number(p.updatedAt||0)>24*60*60*1000);for(const p of due.slice(0,3)){try{const response=await fetch(cleanUrl(p.source),{cache:'no-store'});if(!response.ok)continue;const parsed=parseM3U(await response.text()),normalized=normalizeChannels(parsed,p.id),unique=[...new Map(normalized.map(c=>[c.url,c])).values()];if(unique.length&&!(p.channels?.length>=12&&unique.length<Math.max(3,Math.floor(p.channels.length*.25)))){p.channels=unique;p.updatedAt=Date.now();save(STORE,playlists);if(activePlaylist===p.id)loadPlaylist(p);else renderPlaylists()}}catch{}}}

function loadLib(src){return new Promise((resolve,reject)=>{const existing=[...document.scripts].find(s=>s.src===src);if(existing){if(existing.dataset.loaded==='1')resolve();else{existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',reject,{once:true})}return}const s=document.createElement('script');s.src=src;s.async=true;s.onload=()=>{s.dataset.loaded='1';resolve()};s.onerror=()=>reject(Error('تعذر تحميل مكتبة تشغيل الفيديو'));document.head.appendChild(s)})}
async function ensureLibs(type){
if(type==='hls'&&window.Hls)return true;if(type==='mpegts'&&window.mpegts)return true;if(type==='dash'&&window.dashjs)return true;
const urls={hls:'https://cdn.jsdelivr.net/npm/hls.js@1.6.13/dist/hls.min.js',mpegts:'https://cdn.jsdelivr.net/npm/mpegts.js@1.8.0/dist/mpegts.min.js',dash:'https://cdn.jsdelivr.net/npm/dashjs@4.7.4/dist/dash.all.min.js'};
if(!urls[type])return true;await loadLib(urls[type]);return true;
}
function stopPlayback(){if(autoRetryTimer){clearTimeout(autoRetryTimer);autoRetryTimer=null}if(hls){hls.destroy();hls=null}if(mpeg){mpeg.destroy();mpeg=null}if(dash){dash.reset();dash=null}const v=$('stv2-video');try{v.onerror=null;v.onplaying=null;if(typeof v.pause==='function')v.pause();if(v.tagName==='VIDEO'){v.removeAttribute('src');v.load()}}catch{}currentChannel=null;const card=$('stv2-player-card');card?.classList.remove('is-live','is-testing','is-failed');card?.classList.add('is-idle');$('stv2-player-empty').hidden=false;$('stv2-playing-label').textContent='اختر قناة لبدء المشاهدة';$('stv2-player-status').textContent='المشغل جاهز لاستقبال قائمة قنواتك';$('stv2-video-wrap')?.classList.remove('stv2-stream-playing')}
// Stop any radio stream before television playback starts.
window.addEventListener('sharaf:media-will-play',event=>{if(event.detail?.source!=='television')stopPlayback()});
async function playChannel(c){
if(!c)return;
if(!c.url){status('هذه القناة مدرجة كتردد فضائي ولا يتوفر لها رابط بث إنترنت داخل المشغل.',true);return;}
window.dispatchEvent(new CustomEvent('sharaf:media-will-play',{detail:{source:'television'}}));
const v=$('stv2-video');if(currentChannel?.id!==c.id)autoRetryCount=0;tvDownloadedBytes=0;updateNetworkStats();setQualityOptions([]);$('stv2-quality').innerHTML='<option value="-1">تلقائي</option>';$('stv2-quality').disabled=true;$('stv2-quality').onchange=null;$('stv2-data-saver').checked=!!tvQualityPrefs.dataSaver;setSubtitleOptions([]);$('stv2-subtitles').onchange=null;$('stv2-player-card').scrollIntoView({behavior:'smooth',block:'center'});stopPlayback();currentChannel=c;syncCurrentFavoriteButton();channelStates[c.id]='testing';$('stv2-player-drawer').hidden=true;
$('stv2-player-empty').hidden=true;$('stv2-playing-label').textContent=c.name;
$('stv2-player-status').textContent='جارٍ الاتصال بمصدر البث…';status('جارٍ تشغيل '+c.name+' داخل نافذة تلفزيون شرف…');
const generation=String(Date.now())+Math.random();v.dataset.generation=generation;const playerCard=$('stv2-player-card');playerCard?.classList.remove('is-idle','is-live','is-failed');playerCard?.classList.add('is-testing');
recent=[{url:c.url,name:c.name,logo:c.logo,group:c.group},...recent.filter(x=>x.url!==c.url)].slice(0,40);save(RECENT,recent);
const candidates=[c.url,...(Array.isArray(c.alternates)?c.alternates:[])].filter((x,i,a)=>x&&a.indexOf(x)===i).sort((a,b)=>Number(workingUrls.includes(b))-Number(workingUrls.includes(a)));
let candidateTimer=null,networkRetries=0,mediaRetries=0,attempt=0,started=false,frameCheckStarted=false,activeCandidateUrl='';
const mark=(state,label)=>{channelStates[c.id]=state;if(state==='failed'){failedUrls=[...new Set([...failedUrls,...candidates])].slice(-5000);save('sharaf_tv_failed_urls_v222',failedUrls);renderChannels()}else if(state==='playing'){failedUrls=failedUrls.filter(u=>!candidates.includes(u));save('sharaf_tv_failed_urls_v222',failedUrls)}const node=$('stv2-channel-list')?.querySelector('[data-channel-state="'+CSS.escape(c.id)+'"]');if(node){node.textContent=label;node.className='stv2-channel-state '+(state==='playing'?'is-playing':state==='failed'?'is-failed':'is-testing');}};
const clearWatch=()=>{if(candidateTimer){clearTimeout(candidateTimer);candidateTimer=null}};
const cleanup=()=>{if(hls){hls.destroy();hls=null}if(mpeg){mpeg.destroy();mpeg=null}if(dash){dash.reset();dash=null}};
const failAll=(message)=>{clearWatch();cleanup();$('stv2-player-card').classList.remove('is-live','is-testing');$('stv2-player-card').classList.add('is-failed');mark('failed','تعذر التشغيل');const detail=String(message||'').toLowerCase();let reason='لم يكتمل تشغيل المصدر.';if(c.requiresHeaders||c.userAgent||c.referrer)reason='هذا الرابط يتطلب ترويسة User-Agent أو Referer خاصة؛ متصفح الهاتف يمنع إرسال بعض هذه الترويسات، لذلك قد لا يعمل هذا المصدر داخل المشغل. جرّب رابطاً بديلاً أو قائمة من مزودك.';else if(/user-agent|referer|referrer|http header/.test(detail))reason='هذا المصدر يشترط ترويسة HTTP خاصة لا يسمح متصفح الهاتف بإرسالها مباشرة؛ يلزم رابط بديل من المزود.';else if(/403|forbidden|401|unauthorized/.test(detail))reason='رفض الخادم الوصول (401/403)؛ تحقق من صلاحية الرابط أو اشتراكك.';else if(/404|not found/.test(detail))reason='الرابط غير موجود أو تغيّر لدى مزود البث (404).';else if(/decode|codec|media|format|unsupported/.test(detail))reason='صيغة البث أو الترميز غير مدعومين في هذا المتصفح.';else if(/network|fetch|timeout|timed out|load failed|cors/.test(detail))reason='تعذر الوصول إلى خادم البث؛ قد يكون متوقفاً أو توجد قيود شبكة أو CORS.';else if(/youtube/.test(detail))reason='هذا رابط صفحة YouTube وليس رابط بث مباشر متوافقاً.';$('stv2-player-status').textContent=reason+' لن نعد القناة عاملة حتى ينجح التشغيل.';$('stv2-player-empty').hidden=false;$('stv2-video-wrap')?.classList.remove('stv2-stream-playing');status('تعذر تشغيل '+c.name+'. '+reason+' راجع تفاصيل المشغل أو جرّب مصدراً آخر.',true);if(autoRetryCount<1&&!window.__sharafMatchAutoFallback){autoRetryCount++;autoRetryTimer=setTimeout(()=>{if(currentChannel?.id===c.id)playChannel(c)},12000)}};
const tryNext=(message)=>{if(v.dataset.generation!==generation)return;clearWatch();cleanup();if(attempt<candidates.length){$('stv2-player-status').textContent=message+' — تجربة مصدر بديل '+(attempt+1)+'/'+candidates.length;startCandidate()}else failAll(message)};
v.onwaiting=()=>{if(v.dataset.generation===generation&&!started)$('stv2-player-status').textContent='تم الاتصال بالمصدر؛ جارٍ انتظار بيانات البث…'};v.onplaying=()=>{if(v.dataset.generation!==generation||frameCheckStarted)return;frameCheckStarted=true;$('stv2-player-status').textContent='بدأ الاتصال؛ جارٍ التأكد من استمرار الصورة…';const firstTime=Number(v.currentTime)||0;setTimeout(()=>{if(v.dataset.generation!==generation)return;const advanced=(Number(v.currentTime)||0)-firstTime;if(v.videoWidth>0&&v.videoHeight>0&&v.readyState>=2&&advanced>=0.25){started=true;clearWatch();$('stv2-player-card').classList.remove('is-testing','is-failed');$('stv2-player-card').classList.add('is-live');mark('playing','');if(activeCandidateUrl&&!workingUrls.includes(activeCandidateUrl)){workingUrls=[activeCandidateUrl,...workingUrls].slice(0,1200);save('sharaf_tv_working_urls_v210',workingUrls)}$('stv2-player-status').textContent='البث يعمل';renderChannels();updateEpgPanel()}else{tryNext('لم يثبت استمرار الفيديو؛ الانتقال إلى مصدر بديل')}},3000)};
v.onerror=()=>{if(v.dataset.generation!==generation)return;tryNext('رفض مشغل الفيديو المصدر الحالي')};
async function startCandidate(){
if(v.dataset.generation!==generation)return;
if(attempt>=candidates.length){failAll('انتهت محاولات تشغيل جميع المصادر البديلة.');return}
const url=candidates[attempt++],thisAttempt=attempt;activeCandidateUrl=url;started=false;frameCheckStarted=false;networkRetries=0;mediaRetries=0;
$('stv2-player-status').textContent='جارٍ اختبار المصدر '+attempt+' من '+candidates.length+'…';
mark('testing','جارٍ اختبار المصدر '+attempt);
try{
if(url.includes('.m3u8')&&!v.canPlayType('application/vnd.apple.mpegurl'))await ensureLibs('hls');else if(url.includes('.mpd'))await ensureLibs('dash');else if(url.includes('.ts')&&!window.mpegts)await ensureLibs('mpegts');
if(v.dataset.generation!==generation||attempt!==thisAttempt)return;
candidateTimer=setTimeout(()=>{if(!started)tryNext('انتهت مهلة انتظار البث');},20000);
if(/youtube\.com|youtu\.be/i.test(url))throw Error('رابط YouTube يحتاج مشغلاً مضمناً ولا يعد رابط بث مباشر.');
if(/\.m3u8(?:$|[?#])/i.test(url)){
 if(window.Hls&&Hls.isSupported()){
  hls=new Hls({enableWorker:true,lowLatencyMode:false,backBufferLength:tvQualityPrefs.dataSaver?12:30,maxBufferLength:tvQualityPrefs.dataSaver?12:30,maxMaxBufferLength:tvQualityPrefs.dataSaver?24:60,startLevel:tvQualityPrefs.dataSaver?0:-1,capLevelToPlayerSize:true,abrEwmaDefaultEstimate:tvQualityPrefs.dataSaver?650000:500000,manifestLoadingTimeOut:15000,levelLoadingTimeOut:15000,fragLoadingTimeOut:20000});
  hls.attachMedia(v);hls.loadSource(url);
  hls.on(Hls.Events.SUBTITLE_TRACKS_UPDATED,()=>{if(v.dataset.generation===generation)setSubtitleOptions(hls.subtitleTracks||[])});hls.on(Hls.Events.MANIFEST_PARSED,()=>{if(v.dataset.generation!==generation)return;setSubtitleOptions(hls.subtitleTracks||[]);setQualityOptions(hls.levels.map((l,i)=>({height:l.height||0,bitrate:l.bitrate||0,index:i})).sort((a,b)=>a.height-b.height).map(x=>({...x,index:x.index})),'hls');$('stv2-quality').innerHTML='<option value="-1">تلقائي</option>'+hls.levels.map((l,i)=>'<option value="'+i+'">'+(l.height?l.height+'p':Math.round((l.bitrate||0)/1000)+' kbps')+'</option>').join('');$('stv2-quality').disabled=hls.levels.length<2;applyHlsDataPolicy();restoreChannelQuality();v.play().catch(()=>{$('stv2-player-status').textContent='اضغط زر التشغيل داخل الفيديو إذا لم يبدأ تلقائياً.'})});hls.on(Hls.Events.FRAG_LOADED,(_event,data)=>{if(v.dataset.generation!==generation)return;const bytes=Number(data?.stats?.total||data?.stats?.loaded||0);if(bytes>0)tvDownloadedBytes+=bytes;updateNetworkStats()});
  hls.on(Hls.Events.ERROR,(event,data)=>{
   if(v.dataset.generation!==generation||!data.fatal)return;
   if(data.type===Hls.ErrorTypes.NETWORK_ERROR&&networkRetries<2){networkRetries++;hls.startLoad();return}
   if(data.type===Hls.ErrorTypes.MEDIA_ERROR&&mediaRetries<2){mediaRetries++;hls.recoverMediaError();return}
   tryNext('فشل مصدر HLS الحالي');
  });
 }else if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=url;v.play().catch(()=>{})}
 else throw Error('المتصفح لا يدعم تشغيل HLS.');
}else if(/\.mpd(?:$|[?#])/i.test(url)){
 if(!window.dashjs)throw Error('تعذر تحميل مشغل MPEG-DASH.');
 dash=dashjs.MediaPlayer().create();dash.initialize(v,url,true);if(tvQualityPrefs.dataSaver){try{dash.updateSettings({streaming:{abr:{maxBitrate:{video:850}}}})}catch{}}try{const textTracks=dash.getTracksFor('text')||[];setSubtitleOptions(textTracks);$('stv2-subtitles').onchange=()=>{const q=Number($('stv2-subtitles').value);dash.setTextTrack(q)}}catch{}try{const tracks=dash.getBitrateInfoListFor('video')||[];setQualityOptions(tracks.map((t,i)=>({height:t.height||0,bitrate:t.bitrate||0,index:i})));if(tracks.length>1){dash.updateSettings({streaming:{abr:{autoSwitchBitrate:{video:false}}}});$('stv2-quality').onchange=()=>{const q=Number($('stv2-quality').value);if(q<0){dash.updateSettings({streaming:{abr:{autoSwitchBitrate:{video:true}}}})}else{dash.updateSettings({streaming:{abr:{autoSwitchBitrate:{video:false}}}});dash.setQualityFor('video',q)}}}}catch{}
 dash.on(dashjs.MediaPlayer.events.ERROR,()=>tryNext('فشل مصدر DASH'));
}else if(/\.ts(?:$|[?#])/i.test(url)&&window.mpegts&&mpegts.isSupported()){
 mpeg=mpegts.createPlayer({type:'mpegts',url,isLive:true},{enableWorker:true,enableStashBuffer:true,stashInitialSize:128});
 mpeg.attachMediaElement(v);mpeg.load();mpeg.play().catch(()=>{});
}else{v.src=url;v.play().catch(()=>{})}
}catch(err){tryNext(err.message||'تعذر بدء المصدر')}
}
startCandidate();
}

function switchTab(tab){
activeTab=tab;root.querySelectorAll('.stv2-tabs [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
if(tab==='world'){activeViewMode='watchable';loadGlobalGuide();return}
if(tab==='directory'){activeViewMode='directory';activeCountry='الكل';selectedSatellite='world';activePlaylist='satellite-world';channels=satelliteGuide;$('stv2-list-title').textContent='دليل الأقمار والترددات';renderChannels();status('دليل الترددات يحتفظ بالقنوات التي لا يتوفر لها رابط بث. القنوات القابلة للمشاهدة موجودة في مكتبة العالم.');return}
activeViewMode='watchable';activeCountry='الكل';
if(tab==='free'){loadFreeGuide();return}
if(tab==='favorites'){channels=allKnownChannels().filter(c=>favorites.includes(c.url));$('stv2-list-title').textContent='القنوات المفضلة'}
else if(tab==='recent'){channels=recent.map((c,i)=>({...c,id:'recent-'+i}));$('stv2-list-title').textContent='آخر المشاهدة'}
else if(tab==='playlists'){$('stv2-list-title').textContent='قوائم التشغيل';$('stv2-channel-list').innerHTML='<div class="stv2-empty">اختر قائمة من قسم إدارة قوائمك.</div>';return}
else{const p=currentPlaylist();channels=p?.channels||[];$('stv2-list-title').textContent=p?.name||'قنواتك'}
renderChannels()
}
function allKnownChannels(){return playlists.flatMap(p=>p.channels||[])}

function downloadTextFile(filename,content,mime='audio/x-mpegurl;charset=utf-8'){
 const blob=new Blob(['\uFEFF',content],{type:mime}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=filename;a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function m3uFromChannels(list){
 const cleanAttr=v=>String(v??'').replace(/["\r\n]/g,' ').trim();
 return '#EXTM3U\n'+(list||[]).filter(c=>cleanUrl(c.url)).map(c=>{
  const attrs=[c.epg?'tvg-id="'+cleanAttr(c.epg)+'"':'',c.logo?'tvg-logo="'+cleanAttr(c.logo)+'"':'','group-title="'+cleanAttr(c.group||'عام')+'"'].filter(Boolean).join(' ');
  return '#EXTINF:-1 '+attrs+','+cleanAttr(c.name||'قناة')+'\n'+cleanUrl(c.url);
 }).join('\n')+'\n';
}
async function downloadM3uToDevice(){
 const source=cleanUrl($('stv2-m3u-url').value),current=currentPlaylist();
 try{
  let content='',filename='';
  if(source){
   status('جارٍ تنزيل ملف M3U من الرابط…');
   const response=await fetch(source,{cache:'no-store'});
   if(!response.ok)throw Error('HTTP '+response.status);
   content=await response.text();
   if(!content.trim()||!/^\s*(?:\uFEFF)?#EXTM3U/im.test(content)||!parseM3U(content).length)throw Error('الرابط لم يُرجع قائمة M3U صالحة');
   filename=( $('stv2-m3u-name').value.trim()||'Sharaf-IPTV' ).replace(/[^\p{L}\p{N}_-]+/gu,'-')+'.m3u';
  }else if(current?.channels?.length){
   content=m3uFromChannels(current.channels);
   filename=(current.name||'Sharaf-IPTV').replace(/[^\p{L}\p{N}_-]+/gu,'-')+'.m3u';
  }else{
   status('أدخل رابط M3U أو اختر قائمة محفوظة أولاً.',true);return;
  }
  downloadTextFile(filename,content);
  status('تم تجهيز ملف M3U للتنزيل على جهازك. يمكنك استيراده لاحقاً من تبويب «ملف M3U».');
 }catch(error){
  status('تعذر تنزيل القائمة مباشرة. قد يمنع مزود الخدمة CORS؛ افتح رابط المزود في المتصفح ونزّل ملف M3U، ثم اختره من تبويب «ملف M3U». '+error.message,true);
 }
}

async function loadM3uUrl(){
const url=cleanUrl($('stv2-m3u-url').value);if(!url){status('أدخل رابط M3U يبدأ بـ http أو https.',true);return}
status('جارٍ تنزيل قائمة M3U…');
try{const res=await fetch(url,{cache:'no-store'});if(!res.ok)throw Error('الخادم أعاد HTTP '+res.status);const parsed=parseM3U(await res.text());addPlaylist({id:id(),name:$('stv2-m3u-name').value.trim()||'قائمة M3U',kind:'M3U URL',source:url,channels:normalizeChannels(parsed,id())})}
catch(e){status('تعذر جلب القائمة من المتصفح. قد يمنع مزود الخدمة CORS؛ نزّل ملف M3U من المزود ثم استورده من تبويب «ملف M3U». التفاصيل: '+e.message,true)}
}
async function loadFile(){
const files=Array.from($('stv2-file').files||[]);if(!files.length){status('اختر ملف M3U أو M3U8 أولاً.',true);return}
if(files.some(file=>file.size>25*1024*1024)){status('أحد الملفات يتجاوز الحد المسموح (25 ميغابايت لكل ملف).',true);return}
let imported=0,total=0,duplicates=0,errors=[];const baseName=$('stv2-file-name').value.trim();
for(const file of files){try{
 const raw=await file.text(),lines=raw.replace(/^\\uFEFF/,'').split(/\\r?\\n/),hasHeader=lines.some(x=>x.trim().startsWith('#EXTM3U')),extinf=lines.filter(x=>x.trim().startsWith('#EXTINF')).length;
 if(!hasHeader)throw Error('لا توجد ترويسة #EXTM3U');
 const parsed=parseM3U(raw),normalized=normalizeChannels(parsed,id()),unique=[...new Map(normalized.map(c=>[c.url,c])).values()],dupes=normalized.length-unique.length,missing=Math.max(0,extinf-parsed.length);
 if(!unique.length)throw Error('لا توجد روابط قنوات صالحة');
 const name=files.length===1?(baseName||file.name):(baseName?baseName+' - '+file.name:file.name);
 addPlaylist({id:id(),name,kind:'ملف M3U',source:file.name,channels:unique,updatedAt:Date.now()});
 imported++;total+=unique.length;duplicates+=dupes;if(missing)errors.push(file.name+': '+missing+' مدخل بلا رابط');
 }catch(err){errors.push(file.name+': '+err.message)}}
 $('stv2-file').value='';
 if(imported)status('استوردنا '+imported+' قائمة مستقلة تضم '+total+' قناة. تم تجاهل '+duplicates+' رابطاً مكرراً داخل الملفات.'+(errors.length?' ملاحظات: '+errors.join('؛ '):''));
 else status('لم يتم استيراد أي قائمة: '+errors.join('؛ '),true);
}

async function loadXtream(){
const server=cleanUrl($('stv2-x-server').value),user=$('stv2-x-user').value.trim(),pass=$('stv2-x-pass').value;
if(!server||!user||!pass){status('أدخل عنوان الخادم واسم المستخدم وكلمة المرور.',true);return}
const base=server.replace(/\/+$/,'');const api=base+'/player_api.php?username='+encodeURIComponent(user)+'&password='+encodeURIComponent(pass);
status('جارٍ الاتصال بخادم Xtream وجلب التصنيفات والقنوات…');
try{
const [auth,cats,items]=await Promise.all([fetch(api,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}),fetch(api+'&action=get_live_categories',{cache:'no-store'}).then(r=>r.ok?r.json():[]),fetch(api+'&action=get_live_streams',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()})]);
if(auth.user_info?.auth===0)throw Error('بيانات الدخول غير صحيحة أو الاشتراك غير مفعل');
const categoryMap=new Map((Array.isArray(cats)?cats:[]).map(c=>[String(c.category_id),c.category_name]));
const normalized=(Array.isArray(items)?items:[]).map(c=>({id:c.stream_id,name:c.name,logo:c.stream_icon,group:categoryMap.get(String(c.category_id))||'عام',epg:c.epg_channel_id,url:cleanUrl(c.direct_source||'')||base+'/live/'+encodeURIComponent(user)+'/'+encodeURIComponent(pass)+'/'+c.stream_id+'.m3u8',type:/\.mpd(?:$|[?#])/i.test(c.direct_source||'')?'dash':/\.ts(?:$|[?#])/i.test(c.direct_source||'')?'mpegts':'hls'}));
const p={id:id(),name:$('stv2-x-name').value.trim()||'Xtream IPTV',kind:'Xtream Codes',source:base,channels:normalizeChannels(normalized,id()),credentials:$('stv2-x-save').checked?{server:base,user,pass}:null};
if(!p.channels.length)throw Error('تم الاتصال لكن الخادم لم يُرجع قنوات مباشرة.');
addPlaylist(p);
if(!p.credentials){$('stv2-x-pass').value='';$('stv2-x-user').value=''}
}catch(e){status('تعذر الاتصال بخادم Xtream. قد تكون بيانات الدخول غير صحيحة أو الخادم يمنع CORS من المتصفح. لا يمكن تجاوز حماية مزود الخدمة من داخل التطبيق. '+e.message,true)}
}
function refreshXtream(p){
if(!p?.credentials){status('هذه القائمة لا تحتوي بيانات دخول محفوظة. أعد إدخالها من تبويب Xtream.',true);return}
$('stv2-x-server').value=p.credentials.server;$('stv2-x-user').value=p.credentials.user;$('stv2-x-pass').value=p.credentials.pass;loadXtream()
}

async function loadFreeGuide(){
 const feeds=[
  {name:'القنوات العربية',url:'https://iptv-org.github.io/iptv/languages/ara.m3u'},
  {name:'قنوات العالم العربي',url:'https://iptv-org.github.io/iptv/regions/arab.m3u'}
 ];
 status('جارٍ تحميل القوائم العامة المجانية تلقائياً…');
 const results=await Promise.allSettled(feeds.map(async feed=>{
  const response=await fetch(feed.url,{cache:'no-store'});
  if(!response.ok)throw Error(feed.name+' · HTTP '+response.status);
  return {feed,parsed:parseM3U(await response.text())};
 }));
 const merged=[],seen=new Set(),errors=[];
 for(const result of results){
  if(result.status!=='fulfilled'){errors.push(String(result.reason?.message||result.reason));continue;}
  for(const item of result.value.parsed){
   const url=cleanUrl(item.url);if(!url||seen.has(url))continue;seen.add(url);
   merged.push({...item,id:'sharaf-free-'+merged.length,group:item.group||result.value.feed.name,sourceList:result.value.feed.name});
  }
 }
 if(!merged.length){status('تعذر جلب القوائم العامة الآن. قد يمنع اتصال الشبكة أو المتصفح الوصول إلى مصدر القوائم (CORS). جرّب زر التحديث لاحقاً.'+(errors.length?' '+errors.join(' | '):''),true);return;}
 const p={id:'sharaf-free-public-guide',name:'القنوات المجانية العامة',kind:'قوائم عامة تلقائية',source:feeds.map(x=>x.url).join(' | '),channels:merged};
 playlists=playlists.filter(x=>x.id!==p.id);playlists.unshift(p);save(STORE,playlists);
 activePlaylist=p.id;channels=p.channels;activeGroup='الكل';
 $('stv2-list-title').textContent='القنوات المجانية عبر الإنترنت';$('stv2-search').value='';$('stv2-group').value='الكل';
 renderChannels();renderPlaylists();
 status('تم تحميل '+channels.length+' رابط قناة من القوائم العامة. ليست كل الروابط مضمونة التشغيل؛ قد تتوقف أو تختلف إتاحتها حسب البلد وحقوق الناشر.');
}

async function loadGlobalGuide(force=false){
 const saved=playlists.find(p=>p.id==='sharaf-world-library-v229')||playlists.find(p=>p.id==='sharaf-world-library-v228')||playlists.find(p=>p.id==='sharaf-world-library-v226')||playlists.find(p=>p.id==='sharaf-world-library-v225')||playlists.find(p=>p.id==='sharaf-world-library-v223')||playlists.find(p=>p.id==='sharaf-world-library-v210')||playlists.find(p=>p.id==='sharaf-world-library-v209');
 if(!force){
  const savedPlayable=(saved?.channels||[]).filter(c=>c&&c.url&&!failedUrls.includes(c.url));
  if(savedPlayable.length){loadPlaylist({...saved,channels:savedPlayable});$('stv2-list-title').textContent='مكتبة العالم · '+savedPlayable.length+' قناة قابلة للتجربة';status('المكتبة المحفوظة جاهزة فوراً. تظهر القنوات التي تملك روابط بث فقط؛ صلاحية كل رابط تتأكد عند التشغيل.');return;}
  // Never let an empty or fully-failed cached playlist hide the built-in public catalogue.
  channels=satelliteGuide.filter(c=>(c.satelliteGroup==='nilesat'||c.satelliteGroup==='arabsat'||c.satelliteGroup==='europe'||c.satelliteGroup==='internet')&&c.url&&!failedUrls.includes(c.url));
  activePlaylist='satellite-world';$('stv2-list-title').textContent='قنوات الإنترنت والفضائيات المتاحة للتجربة · '+channels.length;renderChannels();renderPlaylists();
  status(channels.length?'لم تتوفر مكتبة محفوظة قابلة للتشغيل؛ عُرضت القنوات ذات روابط البث الموجودة في الدليل المحلي. صلاحية الروابط تُحسم عند بدء التشغيل.':'لا توجد روابط بث متاحة حالياً في الدليل المحلي. أضف قائمة M3U من إدارة القوائم.');return;
 }
 const feeds=[
  {name:'Nexonic Verified · القنوات العربية',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/languages/ar.m3u',group:'عربي · موثق',limit:1600,verified:true,arabicFeed:true},
  {name:'IPTV-org · اللغة العربية',url:'https://iptv-org.github.io/iptv/languages/ara.m3u',group:'عربي',limit:1600,arabicFeed:true},
  {name:'IPTV-org · العالم العربي',url:'https://iptv-org.github.io/iptv/regions/arab.m3u',group:'العالم العربي',limit:1600,arabicFeed:true},
  {name:'IPTV-org · سورية',url:'https://iptv-org.github.io/iptv/countries/sy.m3u',group:'سورية',limit:350,arabicFeed:true},
  {name:'IPTV-org · مصر',url:'https://iptv-org.github.io/iptv/countries/eg.m3u',group:'مصر',limit:350,arabicFeed:true},
  {name:'IPTV-org · السعودية',url:'https://iptv-org.github.io/iptv/countries/sa.m3u',group:'السعودية',limit:350,arabicFeed:true},
  {name:'IPTV-org · الإمارات',url:'https://iptv-org.github.io/iptv/countries/ae.m3u',group:'الإمارات',limit:300,arabicFeed:true},
  {name:'IPTV-org · العراق',url:'https://iptv-org.github.io/iptv/countries/iq.m3u',group:'العراق',limit:300,arabicFeed:true},
  {name:'IPTV-org · لبنان',url:'https://iptv-org.github.io/iptv/countries/lb.m3u',group:'لبنان',limit:250,arabicFeed:true},
  {name:'IPTV-org · الأردن',url:'https://iptv-org.github.io/iptv/countries/jo.m3u',group:'الأردن',limit:250,arabicFeed:true},
  {name:'IPTV-org · فلسطين',url:'https://iptv-org.github.io/iptv/countries/ps.m3u',group:'فلسطين',limit:250,arabicFeed:true},
  {name:'IPTV-org · الكويت',url:'https://iptv-org.github.io/iptv/countries/kw.m3u',group:'الكويت',limit:200,arabicFeed:true},
  {name:'IPTV-org · قطر',url:'https://iptv-org.github.io/iptv/countries/qa.m3u',group:'قطر',limit:200,arabicFeed:true},
  {name:'IPTV-org · البحرين',url:'https://iptv-org.github.io/iptv/countries/bh.m3u',group:'البحرين',limit:180,arabicFeed:true},
  {name:'IPTV-org · عُمان',url:'https://iptv-org.github.io/iptv/countries/om.m3u',group:'عُمان',limit:180,arabicFeed:true},
  {name:'IPTV-org · اليمن',url:'https://iptv-org.github.io/iptv/countries/ye.m3u',group:'اليمن',limit:180,arabicFeed:true},
  {name:'IPTV-org · الجزائر',url:'https://iptv-org.github.io/iptv/countries/dz.m3u',group:'الجزائر',limit:220,arabicFeed:true},
  {name:'IPTV-org · المغرب',url:'https://iptv-org.github.io/iptv/countries/ma.m3u',group:'المغرب',limit:220,arabicFeed:true},
  {name:'IPTV-org · تونس',url:'https://iptv-org.github.io/iptv/countries/tn.m3u',group:'تونس',limit:180,arabicFeed:true},
  {name:'IPTV-org · ليبيا',url:'https://iptv-org.github.io/iptv/countries/ly.m3u',group:'ليبيا',limit:180,arabicFeed:true},
  {name:'IPTV-org · السودان',url:'https://iptv-org.github.io/iptv/countries/sd.m3u',group:'السودان',limit:180,arabicFeed:true},
  {name:'Nexonic Verified · العالم',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/verified.m3u',group:'قنوات اجتازت الفحص',limit:4200,verified:true},
  {name:'IPTV Nexus · بث اجتاز الفحص',url:'https://dearbulut.github.io/iptv/playlists/online.m3u',group:'قنوات تم فحصها',limit:4200,verified:true},
  {name:'IPTV-org · جميع القنوات العالمية',url:'https://iptv-org.github.io/iptv/index.m3u',group:'قنوات العالم',limit:4200},
  {name:'Nexonic · جميع القنوات المنشورة',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/all.m3u',group:'قنوات العالم',limit:3000},
  {name:'IPTV Nexus · أفضل بث لكل قناة',url:'https://dearbulut.github.io/iptv/playlists/best.m3u',group:'أفضل روابط البث',limit:3000},
  {name:'Free-TV · قنوات مجانية',url:'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8',group:'قنوات مجانية',limit:1000},
  {name:'Legal Free IPTV · قنوات مجانية مرخصة',url:'https://biskyt.github.io/legalFreeIPTVplaylist/live.m3u',group:'قنوات مجانية موثقة',limit:1000},
  {name:'IPTV-org · الرياضة',url:'https://iptv-org.github.io/iptv/categories/sports.m3u',group:'رياضة',limit:900},
  {name:'IPTV-org · الأخبار',url:'https://iptv-org.github.io/iptv/categories/news.m3u',group:'أخبار',limit:900},
  {name:'IPTV-org · الأطفال',url:'https://iptv-org.github.io/iptv/categories/kids.m3u',group:'أطفال',limit:600},
  {name:'IPTV-org · الوثائقيات',url:'https://iptv-org.github.io/iptv/categories/documentary.m3u',group:'وثائقي',limit:600},
  {name:'IPTV-org · الأفلام',url:'https://iptv-org.github.io/iptv/categories/movies.m3u',group:'أفلام',limit:600},
  {name:'IPTV-org · أوروبا',url:'https://iptv-org.github.io/iptv/regions/europe.m3u',group:'أوروبا',limit:2200},
  {name:'IPTV-org · آسيا',url:'https://iptv-org.github.io/iptv/regions/asia.m3u',group:'آسيا',limit:2200},
  {name:'IPTV-org · أفريقيا',url:'https://iptv-org.github.io/iptv/regions/africa.m3u',group:'أفريقيا',limit:1600},
  {name:'IPTV-org · الأمريكتان',url:'https://iptv-org.github.io/iptv/regions/americas.m3u',group:'الأمريكتان',limit:2400},
  {name:'IPTV-org · اللغة الإنجليزية',url:'https://iptv-org.github.io/iptv/languages/eng.m3u',group:'قنوات باللغة الإنجليزية',limit:2200},
  {name:'IPTV-org · اللغة الفرنسية',url:'https://iptv-org.github.io/iptv/languages/fra.m3u',group:'قنوات باللغة الفرنسية',limit:1200},
  {name:'Nexonic · جودة 720p',url:'https://nexonic-technologies.github.io/nexonic-iptv/playlists/quality/720p.m3u',group:'بث 720p',limit:2500,verified:true},
  {name:'IPTV Nexus · جميع الروابط والنسخ الاحتياطية',url:'https://dearbulut.github.io/iptv/playlists/index.m3u',group:'روابط بديلة واحتياطية',limit:5000},
  {name:'Adeel Validated · العربية',url:'https://raw.githubusercontent.com/AdeelWajid/iptv_validated_list/main/playlists/languages/ara.m3u',group:'عربي · فحص يومي إضافي',limit:1800,verified:true,arabicFeed:true,excludeHeaderStreams:true},
  {name:'Adeel Validated · العالم',url:'https://raw.githubusercontent.com/AdeelWajid/iptv_validated_list/main/playlist.m3u',group:'قنوات اجتازت فحصاً يومياً إضافياً',limit:7000,verified:true,excludeHeaderStreams:true},
  {name:'IPTV Nexus · اللغة العربية',url:'https://dearbulut.github.io/iptv/playlists/language/ara.m3u',group:'قنوات عربية · IPTV Nexus',limit:1000,verified:true,arabicFeed:true},
  {name:'IPTV Nexus · الإمارات',url:'https://dearbulut.github.io/iptv/playlists/country/ae.m3u',group:'الإمارات · IPTV Nexus',limit:500,verified:true,arabicFeed:true},
{name:'FreeCastHub · القنوات العامة القانونية',url:'https://raw.githubusercontent.com/freecasthub/public-iptv/main/playlist.m3u',group:'قنوات عامة من جهات بث رسمية',limit:1200,verified:true},
{name:'FreeCastHub · الأخبار',url:'https://raw.githubusercontent.com/freecasthub/public-iptv/main/news.m3u',group:'أخبار عالمية مجانية',limit:500,verified:true},
{name:'FreeCastHub · الرياضة',url:'https://raw.githubusercontent.com/freecasthub/public-iptv/main/sports.m3u',group:'رياضة مجانية',limit:500,verified:true},
{name:'FreeCastHub · التعليم',url:'https://raw.githubusercontent.com/freecasthub/public-iptv/main/education.m3u',group:'تعليم وثقافة',limit:300,verified:true},
{name:'IPTV-org · أوقيانوسيا',url:'https://iptv-org.github.io/iptv/regions/oceania.m3u',group:'أوقيانوسيا',limit:1000},
{name:'IPTV-org · ألمانيا',url:'https://iptv-org.github.io/iptv/countries/de.m3u',group:'ألمانيا',limit:400},
{name:'IPTV-org · المملكة المتحدة',url:'https://iptv-org.github.io/iptv/countries/gb.m3u',group:'المملكة المتحدة',limit:400},
{name:'IPTV-org · فرنسا',url:'https://iptv-org.github.io/iptv/countries/fr.m3u',group:'فرنسا',limit:350},
{name:'IPTV-org · الهند',url:'https://iptv-org.github.io/iptv/countries/in.m3u',group:'الهند',limit:500},
{name:'IPTV-org · تركيا',url:'https://iptv-org.github.io/iptv/countries/tr.m3u',group:'تركيا',limit:350},
{name:'IPTV-org · اليابان',url:'https://iptv-org.github.io/iptv/countries/jp.m3u',group:'اليابان',limit:350},
{name:'IPTV-org · أستراليا',url:'https://iptv-org.github.io/iptv/countries/au.m3u',group:'أستراليا',limit:300},
{name:'IPTV-org · نيوزيلندا',url:'https://iptv-org.github.io/iptv/countries/nz.m3u',group:'نيوزيلندا',limit:200},
{name:'IPTV-org · كندا',url:'https://iptv-org.github.io/iptv/countries/ca.m3u',group:'كندا',limit:350},
{name:'IPTV-org · البرازيل',url:'https://iptv-org.github.io/iptv/countries/br.m3u',group:'البرازيل',limit:350},
{name:'IPTV-org · اللغة الإسبانية',url:'https://iptv-org.github.io/iptv/languages/spa.m3u',group:'لغة · الإسبانية',limit:1600},
{name:'IPTV-org · اللغة البرتغالية',url:'https://iptv-org.github.io/iptv/languages/por.m3u',group:'لغة · البرتغالية',limit:1000},
{name:'IPTV-org · اللغة الألمانية',url:'https://iptv-org.github.io/iptv/languages/deu.m3u',group:'لغة · الألمانية',limit:1000},
{name:'IPTV-org · اللغة الإيطالية',url:'https://iptv-org.github.io/iptv/languages/ita.m3u',group:'لغة · الإيطالية',limit:900},
{name:'IPTV-org · اللغة الروسية',url:'https://iptv-org.github.io/iptv/languages/rus.m3u',group:'لغة · الروسية',limit:1200},
{name:'IPTV-org · اللغة الصينية',url:'https://iptv-org.github.io/iptv/languages/zho.m3u',group:'لغة · الصينية',limit:1000},
{name:'IPTV-org · اللغة اليابانية',url:'https://iptv-org.github.io/iptv/languages/jpn.m3u',group:'لغة · اليابانية',limit:800},
{name:'IPTV-org · اللغة الهندية',url:'https://iptv-org.github.io/iptv/languages/hin.m3u',group:'لغة · الهندية',limit:900},
{name:'IPTV-org · اللغة التركية',url:'https://iptv-org.github.io/iptv/languages/tur.m3u',group:'لغة · التركية',limit:900},
{name:'IPTV-org · اللغة الكورية',url:'https://iptv-org.github.io/iptv/languages/kor.m3u',group:'لغة · الكورية',limit:700},
{name:'IPTV-org · اللغة الأوردية',url:'https://iptv-org.github.io/iptv/languages/urd.m3u',group:'لغة · الأوردية',limit:700},
{name:'IPTV-org · اللغة الفارسية',url:'https://iptv-org.github.io/iptv/languages/fas.m3u',group:'لغة · الفارسية',limit:700},
{name:'IPTV-org · اللغة الإندونيسية',url:'https://iptv-org.github.io/iptv/languages/ind.m3u',group:'لغة · الإندونيسية',limit:700},
{name:'IPTV-org · اللغة التايلاندية',url:'https://iptv-org.github.io/iptv/languages/tha.m3u',group:'لغة · التايلاندية',limit:600},
{name:'IPTV-org · اللغة البولندية',url:'https://iptv-org.github.io/iptv/languages/pol.m3u',group:'لغة · البولندية',limit:600},
{name:'IPTV-org · اللغة الهولندية',url:'https://iptv-org.github.io/iptv/languages/nld.m3u',group:'لغة · الهولندية',limit:600},
{name:'IPTV-org · اللغة الأوكرانية',url:'https://iptv-org.github.io/iptv/languages/ukr.m3u',group:'لغة · الأوكرانية',limit:600},
{name:'IPTV-org · اللغة اليونانية',url:'https://iptv-org.github.io/iptv/languages/ell.m3u',group:'لغة · اليونانية',limit:500},
{name:'IPTV-org · اللغة السويدية',url:'https://iptv-org.github.io/iptv/languages/swe.m3u',group:'لغة · السويدية',limit:400},
{name:'IPTV-org · اللغة النرويجية',url:'https://iptv-org.github.io/iptv/languages/nor.m3u',group:'لغة · النرويجية',limit:400},
{name:'IPTV-org · اللغة الرومانية',url:'https://iptv-org.github.io/iptv/languages/ron.m3u',group:'لغة · الرومانية',limit:500},
{name:'IPTV-org · الولايات المتحدة',url:'https://iptv-org.github.io/iptv/countries/us.m3u',group:'الولايات المتحدة',limit:700},
{name:'IPTV-org · إسبانيا',url:'https://iptv-org.github.io/iptv/countries/es.m3u',group:'إسبانيا',limit:400},
{name:'IPTV-org · البرتغال',url:'https://iptv-org.github.io/iptv/countries/pt.m3u',group:'البرتغال',limit:300},
{name:'IPTV-org · إيطاليا',url:'https://iptv-org.github.io/iptv/countries/it.m3u',group:'إيطاليا',limit:400},
{name:'IPTV-org · روسيا',url:'https://iptv-org.github.io/iptv/countries/ru.m3u',group:'روسيا',limit:500},
{name:'IPTV-org · الصين',url:'https://iptv-org.github.io/iptv/countries/cn.m3u',group:'الصين',limit:400},
{name:'IPTV-org · كوريا الجنوبية',url:'https://iptv-org.github.io/iptv/countries/kr.m3u',group:'كوريا الجنوبية',limit:300},
{name:'IPTV-org · باكستان',url:'https://iptv-org.github.io/iptv/countries/pk.m3u',group:'باكستان',limit:300},
{name:'IPTV-org · بنغلادش',url:'https://iptv-org.github.io/iptv/countries/bd.m3u',group:'بنغلادش',limit:250},
{name:'IPTV-org · إندونيسيا',url:'https://iptv-org.github.io/iptv/countries/id.m3u',group:'إندونيسيا',limit:300},
{name:'IPTV-org · تايلاند',url:'https://iptv-org.github.io/iptv/countries/th.m3u',group:'تايلاند',limit:250},
{name:'IPTV-org · بولندا',url:'https://iptv-org.github.io/iptv/countries/pl.m3u',group:'بولندا',limit:300},
{name:'IPTV-org · هولندا',url:'https://iptv-org.github.io/iptv/countries/nl.m3u',group:'هولندا',limit:250},
{name:'IPTV-org · أوكرانيا',url:'https://iptv-org.github.io/iptv/countries/ua.m3u',group:'أوكرانيا',limit:250},
{name:'IPTV-org · اليونان',url:'https://iptv-org.github.io/iptv/countries/gr.m3u',group:'اليونان',limit:200},
{name:'IPTV-org · السويد',url:'https://iptv-org.github.io/iptv/countries/se.m3u',group:'السويد',limit:200},
{name:'IPTV-org · النرويج',url:'https://iptv-org.github.io/iptv/countries/no.m3u',group:'النرويج',limit:180},
{name:'IPTV-org · المكسيك',url:'https://iptv-org.github.io/iptv/countries/mx.m3u',group:'المكسيك',limit:300},
{name:'IPTV-org · الأرجنتين',url:'https://iptv-org.github.io/iptv/countries/ar.m3u',group:'الأرجنتين',limit:250},
{name:'IPTV-org · تشيلي',url:'https://iptv-org.github.io/iptv/countries/cl.m3u',group:'تشيلي',limit:200},
{name:'IPTV-org · كولومبيا',url:'https://iptv-org.github.io/iptv/countries/co.m3u',group:'كولومبيا',limit:250},
{name:'IPTV-org · جنوب أفريقيا',url:'https://iptv-org.github.io/iptv/countries/za.m3u',group:'جنوب أفريقيا',limit:250},
{name:'IPTV-org · نيجيريا',url:'https://iptv-org.github.io/iptv/countries/ng.m3u',group:'نيجيريا',limit:250},
{name:'IPTV-org · كينيا',url:'https://iptv-org.github.io/iptv/countries/ke.m3u',group:'كينيا',limit:200},
{name:'IPTV-org · غانا',url:'https://iptv-org.github.io/iptv/countries/gh.m3u',group:'غانا',limit:180},
{name:'IPTV-org · إيران',url:'https://iptv-org.github.io/iptv/countries/ir.m3u',group:'إيران',limit:250},
{name:'IPTV-org · أفغانستان',url:'https://iptv-org.github.io/iptv/countries/af.m3u',group:'أفغانستان',limit:180},
{name:'IPTV-org · نيبال',url:'https://iptv-org.github.io/iptv/countries/np.m3u',group:'نيبال',limit:180},
{name:'IPTV-org · سريلانكا',url:'https://iptv-org.github.io/iptv/countries/lk.m3u',group:'سريلانكا',limit:180},
{name:'IPTV-org · ماليزيا',url:'https://iptv-org.github.io/iptv/countries/my.m3u',group:'ماليزيا',limit:220},
{name:'IPTV-org · الفلبين',url:'https://iptv-org.github.io/iptv/countries/ph.m3u',group:'الفلبين',limit:300},
{name:'IPTV-org · سنغافورة',url:'https://iptv-org.github.io/iptv/countries/sg.m3u',group:'سنغافورة',limit:180},
{name:'IPTV-org · قبرص',url:'https://iptv-org.github.io/iptv/countries/cy.m3u',group:'قبرص',limit:150},
{name:'IPTV-org · سويسرا',url:'https://iptv-org.github.io/iptv/countries/ch.m3u',group:'سويسرا',limit:200},
{name:'IPTV-org · النمسا',url:'https://iptv-org.github.io/iptv/countries/at.m3u',group:'النمسا',limit:200},
{name:'IPTV-org · بلجيكا',url:'https://iptv-org.github.io/iptv/countries/be.m3u',group:'بلجيكا',limit:200},
{name:'IPTV-org · أيرلندا',url:'https://iptv-org.github.io/iptv/countries/ie.m3u',group:'أيرلندا',limit:180},
{name:'IPTV-org · التشيك',url:'https://iptv-org.github.io/iptv/countries/cz.m3u',group:'التشيك',limit:180},
{name:'IPTV-org · المجر',url:'https://iptv-org.github.io/iptv/countries/hu.m3u',group:'المجر',limit:180},
{name:'IPTV-org · رومانيا',url:'https://iptv-org.github.io/iptv/countries/ro.m3u',group:'رومانيا',limit:220},
{name:'IPTV-org · بلغاريا',url:'https://iptv-org.github.io/iptv/countries/bg.m3u',group:'بلغاريا',limit:180},
{name:'IPTV-org · صربيا',url:'https://iptv-org.github.io/iptv/countries/rs.m3u',group:'صربيا',limit:180},
{name:'IPTV-org · كرواتيا',url:'https://iptv-org.github.io/iptv/countries/hr.m3u',group:'كرواتيا',limit:160},
{name:'IPTV-org · سلوفينيا',url:'https://iptv-org.github.io/iptv/countries/si.m3u',group:'سلوفينيا',limit:150},
{name:'IPTV-org · سلوفاكيا',url:'https://iptv-org.github.io/iptv/countries/sk.m3u',group:'سلوفاكيا',limit:150},
{name:'IPTV-org · الدنمارك',url:'https://iptv-org.github.io/iptv/countries/dk.m3u',group:'الدنمارك',limit:160},
{name:'IPTV-org · فنلندا',url:'https://iptv-org.github.io/iptv/countries/fi.m3u',group:'فنلندا',limit:160},
{name:'IPTV-org · آيسلندا',url:'https://iptv-org.github.io/iptv/countries/is.m3u',group:'آيسلندا',limit:100},
{name:'IPTV-org · أوروغواي',url:'https://iptv-org.github.io/iptv/countries/uy.m3u',group:'أوروغواي',limit:150},
{name:'IPTV-org · بيرو',url:'https://iptv-org.github.io/iptv/countries/pe.m3u',group:'بيرو',limit:200},
{name:'IPTV-org · الإكوادور',url:'https://iptv-org.github.io/iptv/countries/ec.m3u',group:'الإكوادور',limit:160},
{name:'IPTV-org · فنزويلا',url:'https://iptv-org.github.io/iptv/countries/ve.m3u',group:'فنزويلا',limit:180},
{name:'IPTV-org · بوليفيا',url:'https://iptv-org.github.io/iptv/countries/bo.m3u',group:'بوليفيا',limit:150},
{name:'IPTV-org · كوستاريكا',url:'https://iptv-org.github.io/iptv/countries/cr.m3u',group:'كوستاريكا',limit:150},
{name:'IPTV-org · جمهورية الدومينيكان',url:'https://iptv-org.github.io/iptv/countries/do.m3u',group:'جمهورية الدومينيكان',limit:150},
{name:'IPTV-org · الرسوم المتحركة',url:'https://iptv-org.github.io/iptv/categories/animation.m3u',group:'الرسوم المتحركة',limit:350},
{name:'IPTV-org · الكوميديا',url:'https://iptv-org.github.io/iptv/categories/comedy.m3u',group:'الكوميديا',limit:350},
{name:'IPTV-org · الطبخ',url:'https://iptv-org.github.io/iptv/categories/cooking.m3u',group:'الطبخ',limit:250},
{name:'IPTV-org · الثقافة',url:'https://iptv-org.github.io/iptv/categories/culture.m3u',group:'الثقافة',limit:350},
{name:'IPTV-org · التعليم',url:'https://iptv-org.github.io/iptv/categories/education.m3u',group:'التعليم',limit:350},
{name:'IPTV-org · الترفيه',url:'https://iptv-org.github.io/iptv/categories/entertainment.m3u',group:'الترفيه',limit:500},
{name:'IPTV-org · العائلة',url:'https://iptv-org.github.io/iptv/categories/family.m3u',group:'العائلة',limit:250},
{name:'IPTV-org · العامة',url:'https://iptv-org.github.io/iptv/categories/general.m3u',group:'العامة',limit:700},
{name:'IPTV-org · البرلمان',url:'https://iptv-org.github.io/iptv/categories/legislative.m3u',group:'البرلمان',limit:200},
{name:'IPTV-org · نمط الحياة',url:'https://iptv-org.github.io/iptv/categories/lifestyle.m3u',group:'نمط الحياة',limit:250},
{name:'IPTV-org · الموسيقى',url:'https://iptv-org.github.io/iptv/categories/music.m3u',group:'الموسيقى',limit:700},
{name:'IPTV-org · الدينية',url:'https://iptv-org.github.io/iptv/categories/religious.m3u',group:'الدينية',limit:350},
{name:'IPTV-org · المسلسلات',url:'https://iptv-org.github.io/iptv/categories/series.m3u',group:'المسلسلات',limit:350},
{name:'IPTV-org · الطقس',url:'https://iptv-org.github.io/iptv/categories/weather.m3u',group:'الطقس',limit:150},
 ];
 const isArabicChannel=(item,feed)=>{
  const langs=String(item.language||'').toLowerCase().split(/[;,]/).map(x=>x.trim());
  const countries=String(item.country||'').toLowerCase().split(/[;,]/).map(x=>x.trim());
  const arabicLang=langs.some(x=>/^(ar|ara|arb|arabic|العربية)$/.test(x));
  const arabicName=/[\u0600-\u06ff]/.test(String(item.name||''));
  const arabCountry=countries.some(x=>/^(dz|bh|eg|iq|jo|kw|lb|ly|ma|mr|om|ps|qa|sa|sd|sy|tn|ae|ye)$/.test(x)||/(algeria|bahrain|egypt|iraq|jordan|kuwait|lebanon|libya|morocco|oman|palestine|qatar|saudi|sudan|syria|tunisia|uae|yemen)/.test(x));
  return arabicLang||arabicName||feed.arabicFeed?2:arabCountry?1:0;
 };
 const normalizeKey=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(4k|uhd|fhd|hd|sd|720p|1080p|2160p)\b/gi,'').replace(/[^\p{L}\p{N}]+/gu,'');
 status('جارٍ جمع القنوات العربية أولاً، ثم توسيع المكتبة إلى بقية دول العالم…');
 const results=[];
 for(let i=0;i<feeds.length;i+=5){
  const batch=feeds.slice(i,i+5);
  results.push(...await Promise.allSettled(batch.map(async feed=>{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),22000);
   try{
    const response=await fetch(feed.url,{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw Error(feed.name+' · HTTP '+response.status);
    const raw=await response.text();
    if(raw.length>25*1024*1024)throw Error(feed.name+' · القائمة أكبر من الحد الآمن');
    if(!/^\s*(?:\uFEFF)?#EXTM3U/im.test(raw)||!/#EXTINF/i.test(raw))throw Error(feed.name+' · الاستجابة ليست قائمة M3U صالحة أو لا تحتوي قنوات');
    const items=parseM3U(raw).filter(item=>!(feed.excludeHeaderStreams&&(item.referrer||item.userAgent))).slice(0,feed.limit);
    if(!items.length)throw Error(feed.name+' · لم تُعثر على قنوات صالحة');
    return {feed,items};
   }finally{clearTimeout(timer)}
  })));
 }
 const merged=[],seenUrl=new Map(),seenChannel=new Map(),errors=[];
 // Seed from the previous saved world library first: never discard channels already known/working just because a source omits them today.
 for(const old of (saved?.channels||[])){
  const url=cleanUrl(old.url);if(!url)continue;
  const nameKey=normalizeKey(old.name||old.tvgName),countryKey=String(old.country||'').toLowerCase().trim(),epgKey=String(old.epg||'').toLowerCase().trim(),key=(nameKey||epgKey)+'|'+countryKey;
  const record={...old,url,id:old.id||'sharaf-world-v229-'+merged.length,alternates:Array.isArray(old.alternates)?old.alternates:[],preservedFromPrevious:true};
  if(seenUrl.has(url))continue;
  if(seenChannel.has(key)){const prior=merged[seenChannel.get(key)];prior.alternates=prior.alternates||[];if(url!==prior.url&&!prior.alternates.includes(url))prior.alternates.push(url);seenUrl.set(url,seenChannel.get(key));continue;}
  seenChannel.set(key,merged.length);seenUrl.set(url,merged.length);merged.push(record);
 }
 for(const result of results){
  if(result.status!=='fulfilled'){errors.push(String(result.reason?.message||result.reason));continue}
  const {feed,items}=result.value;
  for(const item of items){
   const url=cleanUrl(item.url);
   if(!url||/youtube\.com\/(?:watch|embed)|youtu\.be\//i.test(url))continue;
   const nameKey=normalizeKey(item.name||item.tvgName);
   const countryKey=String(item.country||'').toLowerCase().trim();
   const epgKey=String(item.epg||'').toLowerCase().trim();
   const key=(nameKey||epgKey||url)+'|'+countryKey;
   const arabicPriority=isArabicChannel(item,feed);
   if(seenUrl.has(url)){
    const same=merged[seenUrl.get(url)];
    if(same){same.verified=!!(same.verified||feed.verified);same.arabicPriority=Math.max(same.arabicPriority||0,arabicPriority);if(!same.logo&&item.logo)same.logo=item.logo;if(!same.epg&&item.epg)same.epg=item.epg;if(!same.referrer&&item.referrer)same.referrer=item.referrer;if(!same.userAgent&&item.userAgent)same.userAgent=item.userAgent;same.requiresHeaders=!!(same.requiresHeaders||item.userAgent||item.referrer);}
    continue;
   }
   if(seenChannel.has(key)){
    const existing=merged[seenChannel.get(key)];
    existing.alternates=existing.alternates||[];
    if(url!==existing.url&&!existing.alternates.includes(url))existing.alternates.push(url);
    existing.verified=!!(existing.verified||feed.verified);
    existing.arabicPriority=Math.max(existing.arabicPriority||0,arabicPriority);
    if(!existing.logo&&item.logo)existing.logo=item.logo;
    if(!existing.epg&&item.epg)existing.epg=item.epg;
    seenUrl.set(url,seenChannel.get(key));
    continue;
   }
   const record={...item,id:'sharaf-world-v229-'+merged.length,group:item.group&&item.group!=='عام'?item.group:feed.group,sourceList:feed.name,alternates:[],verified:!!feed.verified,arabicPriority};
   seenChannel.set(key,merged.length);seenUrl.set(url,merged.length);merged.push(record);
  }
 }
 if(!merged.length){
  if(saved){status('تعذر تحديث المصادر حالياً؛ احتفظ تلفزيون شرف بالمكتبة السابقة دون حذفها. '+errors.slice(0,3).join(' | '),true);return}
  status('لم تنجح أي قائمة في التحميل. قد يمنع الاتصال CORS أو يكون المصدر متوقفاً. '+errors.slice(0,3).join(' | '),true);return;
 }
 merged.sort((a,b)=>(b.arabicPriority||0)-(a.arabicPriority||0)||(Number(b.verified)-Number(a.verified)));
 const finalChannels=normalizeChannels(merged.slice(0,12000),'sharaf-world-v228');
 const p={id:'sharaf-world-library-v229',name:'Sharaf Global IPTV · العالم والعربية أولاً',kind:'مكتبة M3U عالمية متعددة المصادر',source:feeds.map(x=>x.url).join(' | '),channels:finalChannels};
 playlists=playlists.filter(x=>!['sharaf-world-library-v209','sharaf-world-library-v210','sharaf-world-library-v221','sharaf-world-library-v222','sharaf-world-library-v223','sharaf-world-library-v225','sharaf-world-library-v228','sharaf-world-library-v229'].includes(x.id));
 playlists.unshift(p);
 let savedOk=save(STORE,playlists);
 if(!savedOk&&p.channels.length>5000){p.channels=p.channels.slice(0,7000);savedOk=save(STORE,playlists)}
 try{localStorage.setItem('sharaf-world-library-v229-updated',String(Date.now()))}catch{}
 activePlaylist=p.id;channels=p.channels;activeGroup='الكل';activeCountry='الكل';activeLanguage='الكل';activeViewMode='watchable';channelRenderLimit=80;
 $('stv2-search').value='';$('stv2-group').value='الكل';$('stv2-country').value='الكل';$('stv2-language').value='الكل';
 $('stv2-list-title').textContent='Sharaf Global IPTV · '+channels.length+' قناة';
 renderChannels();renderPlaylists();
 const arabicCount=channels.filter(c=>(c.arabicPriority||0)>=2).length,verifiedCount=channels.filter(c=>c.verified).length;
 status('اكتمل التجميع: '+channels.length+' قناة · منها '+arabicCount+' قناة عربية أو ذات أولوية عربية · '+verifiedCount+' قناة اجتازت فحص المصدر. نجح '+results.filter(x=>x.status==='fulfilled').length+' من '+feeds.length+' مصدراً. '+(errors.length?'تعذر الوصول إلى '+errors.length+' مصادر أخرى. ':'')+(savedOk?'حُفظت المكتبة على الجهاز.':'تعذر حفظ المكتبة كاملة بسبب مساحة التخزين؛ تبقى متاحة لهذه الجلسة.'));
}

const AUTO_REFRESH_KEY='sharaf_tv_world_last_success_v229';
const AUTO_ATTEMPT_KEY='sharaf_tv_world_last_attempt_v229';
let autoRefreshRunning=false;
async function refreshWorldLibraryIfDue(reason='scheduled'){
 if(autoRefreshRunning||activeTab!=='world'||!navigator.onLine||document.hidden)return;
 const now=Date.now(),lastSuccess=Number(localStorage.getItem(AUTO_REFRESH_KEY)||localStorage.getItem('sharaf-world-library-v229-updated')||localStorage.getItem('sharaf-world-library-v228-updated')||localStorage.getItem('sharaf-world-library-v225-updated')||localStorage.getItem('sharaf-world-library-v223-updated')||localStorage.getItem('sharaf-world-library-v210-updated')||0),lastAttempt=Number(localStorage.getItem(AUTO_ATTEMPT_KEY)||0);
 if(now-lastSuccess<24*60*60*1000||now-lastAttempt<2*60*60*1000)return;
 autoRefreshRunning=true;
 try{
  localStorage.setItem(AUTO_ATTEMPT_KEY,String(now));
  const before=Number(localStorage.getItem('sharaf-world-library-v229-updated')||0);
  await loadGlobalGuide(true);
  const after=Number(localStorage.getItem('sharaf-world-library-v229-updated')||0);
  if(after>before||after>lastSuccess){
   localStorage.setItem(AUTO_REFRESH_KEY,String(after||Date.now()));
   status('تم تحديث مكتبة القنوات تلقائياً من المصادر المتاحة. يستمر تشغيل القناة الحالية دون إيقاف.');
  }
 }catch(error){
  status('تعذر التحديث التلقائي الآن؛ احتفظ تلفزيون شرف بآخر مكتبة محفوظة وسيعيد المحاولة لاحقاً.',true);
 }finally{autoRefreshRunning=false}
}
function startWorldAutoRefresh(){
 const check=()=>refreshWorldLibraryIfDue('lifecycle');
 setTimeout(check,2200);
 window.addEventListener('online',check);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 setInterval(check,30*60*1000);
}

function setQualityOptions(levels,engine){
 const select=$('stv2-quality');if(!select)return;
 qualityChoices=Array.isArray(levels)?levels:[];
 const opts=['<option value="-1">تلقائي</option>',...qualityChoices.map((l,i)=>'<option value="'+i+'">'+esc(l.height?l.height+'p':Math.round((l.bitrate||0)/1000)+' kbps')+'</option>')];
 select.innerHTML=opts.join('');select.value='-1';select.disabled=qualityChoices.length<2;
 select.title=qualityChoices.length>1?'اختر جودة متاحة من المصدر':'المصدر لا يوفر أكثر من جودة قابلة للاختيار';
}
function setSubtitleOptions(tracks){
 const select=$('stv2-subtitles');if(!select)return;
 const list=Array.isArray(tracks)?tracks:[];
 select.innerHTML='<option value="-1">إيقاف</option>'+list.map((t,i)=>'<option value="'+i+'">'+esc(t.name||t.lang||t.label||('مسار '+(i+1)))+'</option>').join('');
 select.value='-1';select.disabled=!list.length;
}
function changeChannel(direction){
 const list=channels.filter(c=>c.url);if(!list.length){status('لا توجد قنوات قابلة للتشغيل في القائمة الحالية.',true);return}
 let index=list.findIndex(c=>c.url===currentChannel?.url||c.id===currentChannel?.id);
 if(index<0)index=direction>0?-1:0;
 const next=list[(index+direction+list.length)%list.length];playChannel(next);
}
function voiceSearch(){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech){status('البحث الصوتي غير مدعوم في هذا المتصفح؛ استخدم البحث النصي.',true);return}
 const rec=new Speech();rec.lang='ar';rec.interimResults=false;rec.maxAlternatives=1;
 $('stv2-voice-search').textContent='🎙…';rec.onresult=e=>{$('stv2-search').value=e.results?.[0]?.[0]?.transcript||'';renderChannels()};
 rec.onerror=()=>status('تعذر التقاط الصوت. تحقق من إذن الميكروفون.',true);
 rec.onend=()=>{$('stv2-voice-search').textContent='🎙'};rec.start();
}
function parseXmlTvDate(value){
 const m=String(value||'').match(/^(\\d{4})(\\d{2})(\\d{2})(\\d{2})(\\d{2})(\\d{2})\\s*([+-]\\d{4})?/);
 if(!m)return NaN;const zone=m[7]||'+0000',sign=zone[0]==='-'?-1:1,offset=(Number(zone.slice(1,3))*60+Number(zone.slice(3,5)))*sign;
 return Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]-offset,+m[6]);
}
function parseEpgXml(raw){
 const doc=new DOMParser().parseFromString(raw,'application/xml');if(doc.querySelector('parsererror'))throw Error('ملف XMLTV غير صالح.');
 const channelsMap={};doc.querySelectorAll('channel').forEach(n=>{const id=n.getAttribute('id');if(id)channelsMap[id]=n.querySelector('display-name')?.textContent?.trim()||id});
 const now=Date.now(),items=[];doc.querySelectorAll('programme').forEach(n=>{const start=parseXmlTvDate(n.getAttribute('start')),stop=parseXmlTvDate(n.getAttribute('stop'));if(!Number.isFinite(start)||!Number.isFinite(stop)||stop<now-3600000||start>now+86400000)return;items.push({channel:n.getAttribute('channel')||'',start,stop,title:n.querySelector('title')?.textContent?.trim()||'برنامج',desc:n.querySelector('desc')?.textContent?.trim()||''})});
 if(!Object.keys(channelsMap).length&&!items.length)throw Error('ملف XMLTV لا يحتوي قنوات أو برامج قابلة للقراءة.');epgChannels=channelsMap;epgPrograms=items.sort((a,b)=>a.start-b.start).slice(0,12000);updateEpgPanel();status('تم تحميل دليل البرامج: '+Object.keys(channelsMap).length+' قناة و'+epgPrograms.length+' برنامجاً. طابق معرف القناة tvg-id مع دليل XMLTV لعرض الجدول بدقة.');
}
async function loadEpgUrl(){const url=cleanUrl($('stv2-epg-url').value);if(!url){status('أدخل رابط XMLTV صالحاً.',true);return}try{status('جارٍ تحميل دليل البرامج…');const res=await fetch(url,{cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);const raw=await res.text();if(raw.length>30*1024*1024)throw Error('ملف الدليل أكبر من الحد المسموح');parseEpgXml(raw);localStorage.setItem('sharaf_tv_epg_url_v217',url);status('تم تحميل الدليل وحفظ رابطه لهذا الجهاز لتسهيل تحديثه لاحقاً.')}catch(e){status('تعذر تحميل EPG. قد يمنع المصدر CORS أو يكون الرابط غير متاح. '+e.message,true)}}
async function loadEpgFile(){const f=$('stv2-epg-file').files?.[0];if(!f){status('اختر ملف XMLTV أولاً.',true);return}try{parseEpgXml(await f.text())}catch(e){status('تعذر قراءة ملف EPG: '+e.message,true)}}
function updateEpgPanel(){
 const box=$('stv2-epg-content');if(!box)return;
 if(!currentChannel){box.textContent='اختر قناة ثم حمّل دليل البرامج.';return}
 let key=currentChannel.epg||'';if(!key){const norm=s=>String(s||'').toLocaleLowerCase().replace(/[\\s\\W_]+/g,'');const target=norm(currentChannel.name);key=Object.keys(epgChannels).find(k=>norm(epgChannels[k])===target)||''}const now=Date.now(),rows=epgPrograms.filter(p=>p.channel===key);
 const current=rows.find(p=>p.start<=now&&p.stop>now),next=rows.find(p=>p.start>now);
 const fmt=t=>new Intl.DateTimeFormat('ar',{hour:'2-digit',minute:'2-digit'}).format(new Date(t));
 box.innerHTML=(current?'<p><b>يعرض الآن:</b> '+esc(current.title)+' · '+fmt(current.start)+'–'+fmt(current.stop)+'</p>':'<p>لا تتوفر بيانات البرنامج الحالي لهذه القناة.</p>')+(next?'<p><b>التالي:</b> '+esc(next.title)+' · '+fmt(next.start)+'</p>':'');
}
async function shareChannel(){
 if(!currentChannel){status('اختر قناة أولاً لمشاركتها.',true);return}
 const text='أشاهد قناة '+currentChannel.name+' عبر تلفزيون شرف';
 try{if(navigator.share)await navigator.share({title:'تلفزيون شرف',text});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);status('تم نسخ اسم القناة للمشاركة.')}else status(text)}catch(e){if(e.name!=='AbortError')status('تعذرت المشاركة من هذا الجهاز.',true)}
}
function exportBackup(){
 const data={version:217,createdAt:new Date().toISOString(),playlists,favorites,recent,workingUrls};
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Sharaf-TV-backup-v217.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('تم تجهيز النسخة الاحتياطية المحلية.');
}
async function importBackup(e){
 const f=e.target.files?.[0];if(!f)return;
 try{const data=JSON.parse(await f.text());if(!data||!Array.isArray(data.playlists)||!Array.isArray(data.favorites))throw Error('ملف النسخة الاحتياطية غير متوافق');
 const merged=new Map(playlists.map(p=>[p.id,p]));data.playlists.filter(p=>p&&Array.isArray(p.channels)).forEach(p=>merged.set(p.id||('restored-'+Date.now()+'-'+merged.size),p));playlists=[...merged.values()];favorites=[...new Set([...favorites,...data.favorites])];recent=[...new Map([...(data.recent||[]),...recent].filter(x=>x?.url).map(x=>[x.url,x])).values()].slice(0,80);workingUrls=[...new Set([...workingUrls,...(Array.isArray(data.workingUrls)?data.workingUrls:[])])].slice(0,1200);
 save(STORE,playlists);save(FAV,favorites);save(RECENT,recent);save('sharaf_tv_working_urls_v210',workingUrls);renderPlaylists();status('تم دمج النسخة الاحتياطية مع بيانات هذا الجهاز دون حذف القوائم الأخرى.');
 }catch(err){status('تعذرت استعادة النسخة: '+err.message,true)}finally{e.target.value=''}
}

function bind(){
root.addEventListener('click',e=>{
const currentFav=e.target.closest('#stv2-favorite-current');if(currentFav){if(!currentChannel?.url){status('شغّل قناة أولاً لإضافتها إلى المفضلة.',true);return}favorites=favorites.includes(currentChannel.url)?favorites.filter(x=>x!==currentChannel.url):[...favorites,currentChannel.url];save(FAV,favorites);syncCurrentFavoriteButton();status(favorites.includes(currentChannel.url)?'أضيفت '+currentChannel.name+' إلى المفضلة.':'أزيلت '+currentChannel.name+' من المفضلة.');return}
const countryToggle=e.target.closest('#stv2-countries-toggle');if(countryToggle){const panel=$('stv2-country-browser');panel.hidden=!panel.hidden;if(!panel.hidden){$('stv2-country-search').value='';renderCountryBrowser();panel.scrollIntoView({behavior:'smooth',block:'nearest'})}return}
const countryClose=e.target.closest('#stv2-countries-close');if(countryClose){$('stv2-country-browser').hidden=true;return}
const countryPick=e.target.closest('[data-country-pick]');if(countryPick){chooseCountry(countryPick.dataset.countryPick);return}
const more=e.target.closest('[data-load-more]');if(more){channelRenderLimit+=80;renderChannels();return}
const view=e.target.closest('[data-view-mode]');if(view){channelRenderLimit=80;activeViewMode=view.dataset.viewMode;root.querySelectorAll('[data-view-mode]').forEach(x=>x.classList.toggle('active',x===view));renderChannels();return}
const sat=e.target.closest('[data-satellite]');if(sat){selectSatellite(sat.dataset.satellite);return}
const tab=e.target.closest('[data-tab]');if(tab){switchTab(tab.dataset.tab);return}
const sourceAction=e.target.closest('[data-source-action]');if(sourceAction){const key=sourceAction.dataset.sourceAction;if(key==='manage'){const manage=root.querySelector('.stv2-manage');manage?.scrollIntoView({behavior:'smooth',block:'start'});return}const panel=$('stv2-source-panel');panel.hidden=false;root.querySelectorAll('[data-source]').forEach(x=>x.classList.toggle('active',x.dataset.source===key));root.querySelectorAll('[data-source-panel]').forEach(x=>x.hidden=x.dataset.sourcePanel!==key);panel.scrollIntoView({behavior:'smooth',block:'nearest'});if(key==='file')$('stv2-file').click();else if(key==='xtream')$('stv2-x-server').focus({preventScroll:true});else if(key==='m3u')$('stv2-m3u-url').focus({preventScroll:true});return}
const src=e.target.closest('[data-source]');if(src){root.querySelectorAll('[data-source]').forEach(x=>x.classList.toggle('active',x===src));root.querySelectorAll('[data-source-panel]').forEach(x=>x.hidden=x.dataset.sourcePanel!==src.dataset.source);return}
const group=e.target.closest('[data-group]');if(group){activeGroup=group.dataset.group;$('stv2-group').value=activeGroup;renderChannels();return}
const play=e.target.closest('[data-play]');if(play){const c=channels.find(x=>x.id===play.dataset.play)||allKnownChannels().find(x=>x.id===play.dataset.play);playChannel(c);return}
const channelCard=e.target.closest('[data-channel-card]');if(channelCard&&!e.target.closest('a,button')){const c=channels.find(x=>x.id===channelCard.dataset.channelCard)||allKnownChannels().find(x=>x.id===channelCard.dataset.channelCard);if(c?.url)playChannel(c);return}
const fav=e.target.closest('[data-fav]');if(fav){const url=fav.dataset.fav;favorites=favorites.includes(url)?favorites.filter(x=>x!==url):[...favorites,url];save(FAV,favorites);fav.classList.toggle('active',favorites.includes(url));status(favorites.includes(url)?'أضيفت القناة إلى المفضلة.':'أزيلت القناة من المفضلة.');return}
const load=e.target.closest('[data-load-list]');if(load){const p=playlists.find(x=>x.id===load.dataset.loadList);if(p){loadPlaylist(p);switchTab('channels')}return}
const refreshList=e.target.closest('[data-refresh-list]');if(refreshList){refreshSavedM3U(playlists.find(x=>x.id===refreshList.dataset.refreshList));return}
const checkList=e.target.closest('[data-check-list]');if(checkList){checkPlaylistLinks(playlists.find(x=>x.id===checkList.dataset.checkList));return}
const exportList=e.target.closest('[data-export-list]');if(exportList){exportPlaylistFile(playlists.find(x=>x.id===exportList.dataset.exportList));return}
const renameList=e.target.closest('[data-rename-list]');if(renameList){renamePlaylist(playlists.find(x=>x.id===renameList.dataset.renameList));return}
const del=e.target.closest('[data-delete-list]');if(del){const p=playlists.find(x=>x.id===del.dataset.deleteList);if(!p)return;if(!confirm('هل تريد حذف قائمة '+p.name+' من هذا الجهاز؟'))return;playlists=playlists.filter(x=>x.id!==p.id);save(STORE,playlists);if(activePlaylist===p.id){activePlaylist='';channels=[];renderChannels()}renderPlaylists();status('تم حذف القائمة من هذا الجهاز.');return}
});
$('stv2-add-m3u').addEventListener('click',loadM3uUrl);$('stv2-add-file').addEventListener('click',loadFile);$('stv2-add-xtream').addEventListener('click',loadXtream);$('stv2-download-m3u').addEventListener('click',downloadM3uToDevice);
$('stv2-toggle-source').addEventListener('click',()=>$('stv2-source-panel').hidden=!$('stv2-source-panel').hidden);
$('stv2-country-search').addEventListener('input',renderCountryBrowser);
$('stv2-search').addEventListener('input',()=>{channelRenderLimit=80;renderChannels()});$('stv2-group').addEventListener('change',()=>{channelRenderLimit=80;activeGroup=$('stv2-group').value;renderChannels()});$('stv2-country').addEventListener('change',()=>{channelRenderLimit=80;activeCountry=$('stv2-country').value;renderChannels()});$('stv2-language').addEventListener('change',()=>{channelRenderLimit=80;activeLanguage=$('stv2-language').value;renderChannels()});
$('stv2-refresh').addEventListener('click',()=>{const p=currentPlaylist();if(activeTab==='world'||(p?.id==='sharaf-world-library-v209'||p?.id==='sharaf-world-library-v210'||p?.id==='sharaf-world-library-v223'))loadGlobalGuide(true);else if(p?.kind==='Xtream Codes')refreshXtream(p);else if(p?.kind==='M3U URL'){$('stv2-m3u-url').value=p.source;loadM3uUrl()}else status('لإعادة تحميل ملف M3U، اختر الملف مرة أخرى من تبويب ملف M3U.')});
$('stv2-stop').addEventListener('click',()=>{stopPlayback();currentChannel=null;syncCurrentFavoriteButton();$('stv2-playing-label').textContent='تم إيقاف التشغيل';$('stv2-player-status').textContent='المشغل متوقف'});
$('stv2-fullscreen').addEventListener('click',()=>{const v=$('stv2-video');if(v.requestFullscreen)v.requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()});
const tv217Video=$('stv2-video'),tv217Card=$('stv2-player-card');let tv217ShotUrl='',tv217SleepTimer=null,tv217HideTimer=null,tv217Zoom=1;
function tv217RefreshAudio(){const sel=$('stv2-audio-track');if(!sel)return;const tracks=(hls&&Array.isArray(hls.audioTracks)&&hls.audioTracks.length)?hls.audioTracks:tv217Video.audioTracks;sel.innerHTML='<option value="-1">تلقائي / المسار الافتراضي</option>';if(!tracks||!tracks.length){sel.disabled=true;return}Array.from(tracks).forEach((t,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=t.name||t.label||t.lang||t.language||('مسار صوت '+(i+1));sel.appendChild(o)});sel.disabled=tracks.length<2}
function tv217ShowTools(){tv217Card?.classList.remove('stv2-controls-hidden');if(tv217HideTimer)clearTimeout(tv217HideTimer);if(!tv217Video.paused)tv217HideTimer=setTimeout(()=>tv217Card?.classList.add('stv2-controls-hidden'),4500)}
function tv217Capture(){if(!tv217Video||!tv217Video.videoWidth||!tv217Video.videoHeight){status('انتظر ظهور صورة البث قبل التقاطها.',true);return}try{const canvas=document.createElement('canvas');canvas.width=tv217Video.videoWidth;canvas.height=tv217Video.videoHeight;canvas.getContext('2d').drawImage(tv217Video,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(!blob){status('لم يتمكن المتصفح من إنشاء الصورة.',true);return}if(tv217ShotUrl)URL.revokeObjectURL(tv217ShotUrl);tv217ShotUrl=URL.createObjectURL(blob);$('stv2-shot-image').src=tv217ShotUrl;$('stv2-shot-preview').hidden=false;$('stv2-shot-preview').dataset.filename='Sharaf-TV-'+Date.now()+'.png';},'image/png')}catch(err){status('تعذر التقاط الصورة؛ قد يمنع مصدر البث الوصول إلى إطار الفيديو لأسباب تتعلق بسياسة CORS أو حماية المحتوى.',true)}}
$('stv2-screenshot').addEventListener('click',tv217Capture);
$('stv2-shot-close').addEventListener('click',()=>$('stv2-shot-preview').hidden=true);
$('stv2-shot-save').addEventListener('click',()=>{if(!tv217ShotUrl)return;const a=document.createElement('a');a.href=tv217ShotUrl;a.download=$('stv2-shot-preview').dataset.filename||'Sharaf-TV.png';a.click();status('تم تجهيز لقطة البث للحفظ على الجهاز.')});
$('stv2-shot-share').addEventListener('click',async()=>{if(!tv217ShotUrl)return;try{const blob=await(await fetch(tv217ShotUrl)).blob(),file=new File([blob],$('stv2-shot-preview').dataset.filename||'Sharaf-TV.png',{type:'image/png'});if(navigator.canShare?.({files:[file]})&&navigator.share)await navigator.share({files:[file],title:'لقطة من تلفزيون شرف'});else{$('stv2-shot-save').click();status('المشاركة بالصور غير مدعومة هنا؛ تم تجهيز الحفظ بدلاً منها.')}}catch{status('تعذرت مشاركة الصورة من هذا الجهاز.',true)}});
$('stv2-fit').addEventListener('change',e=>{tv217Video.style.objectFit=e.target.value});
$('stv2-zoom-in').addEventListener('click',()=>{tv217Zoom=Math.min(2.5,tv217Zoom+.1);tv217Video.style.transform='scale('+tv217Zoom+')'});
$('stv2-zoom-out').addEventListener('click',()=>{tv217Zoom=Math.max(1,tv217Zoom-.1);tv217Video.style.transform='scale('+tv217Zoom+')'});
$('stv2-audio-track').addEventListener('change',e=>{const index=Number(e.target.value);if(hls&&Array.isArray(hls.audioTracks)&&hls.audioTracks.length){hls.audioTrack=index<0?-1:index;return}const tracks=tv217Video.audioTracks;if(!tracks)return;Array.from(tracks).forEach((t,i)=>{t.enabled=index<0?i===0:i===index})});
tv217Video.addEventListener('loadedmetadata',tv217RefreshAudio);tv217Video.addEventListener('playing',()=>{tv217RefreshAudio();tv217ShowTools();const empty=$('stv2-player-empty');if(currentChannel&&!tv217Video.paused&&tv217Video.currentSrc&&empty){empty.hidden=true;$('stv2-video-wrap')?.classList.add('stv2-stream-playing')}});['loadeddata','canplay','timeupdate'].forEach(eventName=>tv217Video.addEventListener(eventName,()=>{if(currentChannel&&!tv217Video.paused&&tv217Video.currentSrc&&tv217Video.readyState>=2&&(tv217Video.videoWidth>0||tv217Video.currentTime>0.15)){const empty=$('stv2-player-empty');if(empty)empty.hidden=true;$('stv2-video-wrap')?.classList.add('stv2-stream-playing')}}));tv217Video.addEventListener('pause',()=>{if(tv217HideTimer)clearTimeout(tv217HideTimer);tv217Card?.classList.remove('stv2-controls-hidden')});
$('stv2-pip').addEventListener('click',async()=>{try{if(document.pictureInPictureElement){await document.exitPictureInPicture();return}if(document.pictureInPictureEnabled&&tv217Video.requestPictureInPicture)await tv217Video.requestPictureInPicture();else if(tv217Video.webkitSetPresentationMode)tv217Video.webkitSetPresentationMode('picture-in-picture');else status('النافذة العائمة غير مدعومة في هذا المتصفح أو لهذا المصدر.',true)}catch{status('تعذر فتح النافذة العائمة؛ قد لا يدعمها مصدر البث.',true)}});
$('stv2-sleep').addEventListener('change',e=>{if(tv217SleepTimer)clearTimeout(tv217SleepTimer);const minutes=Number(e.target.value);if(!minutes){status('تم إلغاء مؤقت إيقاف التشغيل.');return}tv217SleepTimer=setTimeout(()=>{stopPlayback();currentChannel=null;$('stv2-playing-label').textContent='أوقف المؤقت التشغيل';$('stv2-player-status').textContent='تم إيقاف التشغيل تلقائياً';$('stv2-sleep').value='0';status('انتهى مؤقت إيقاف التشغيل.')},minutes*60000);status('سيتم إيقاف التشغيل بعد '+minutes+' دقيقة.')});
$('stv2-last-channel').addEventListener('click',()=>{const last=recent.find(x=>x?.url);if(!last){status('لا توجد قناة سابقة في سجل المشاهدة.',true);return}const found=allKnownChannels().find(c=>c.url===last.url)||last;playChannel(found)});syncCurrentFavoriteButton();
[tv217Video,tv217Card].forEach(el=>{el?.addEventListener('pointermove',tv217ShowTools,{passive:true});el?.addEventListener('touchstart',tv217ShowTools,{passive:true})});

$('stv2-quality').addEventListener('change',()=>{const value=Number($('stv2-quality').value);if(!Number.isFinite(value))return;if(hls){if(value<0){if(tvQualityPrefs.dataSaver)applyHlsDataPolicy();else{hls.autoLevelCapping=-1;hls.currentLevel=-1}}else{hls.autoLevelCapping=-1;hls.currentLevel=value}saveChannelQuality(value)}else if(dash&&value>=0){try{dash.updateSettings({streaming:{abr:{autoSwitchBitrate:{video:false}}}});dash.setQualityFor('video',value)}catch{}}});$('stv2-data-saver').checked=!!tvQualityPrefs.dataSaver;$('stv2-data-saver').addEventListener('change',()=>{tvQualityPrefs.dataSaver=$('stv2-data-saver').checked;saveQualityPrefs();if(hls)applyHlsDataPolicy();else if(dash){try{dash.updateSettings({streaming:{abr:{maxBitrate:{video:tvQualityPrefs.dataSaver?850:0}}}})}catch{}}if(currentChannel&&!/\.m3u8(?:$|[?#])/i.test(currentChannel.url||''))$('stv2-player-status').textContent='قد لا يسمح هذا المصدر بخفض الجودة من داخل المشغل؛ يعتمد التوفير على خيارات مزود البث.'});if(navigator.connection?.addEventListener)navigator.connection.addEventListener('change',updateNetworkStats);
$('stv2-subtitles').addEventListener('change',()=>{const value=Number($('stv2-subtitles').value);if(hls&&Number.isFinite(value))hls.subtitleTrack=value});
$('stv2-share').addEventListener('click',shareChannel);
$('stv2-prev').addEventListener('click',()=>changeChannel(-1));$('stv2-next').addEventListener('click',()=>changeChannel(1));$('stv2-drawer-toggle').addEventListener('click',()=>{$('stv2-player-drawer').hidden=!$('stv2-player-drawer').hidden;renderPlayerDrawer(channels)});$('stv2-drawer-close').addEventListener('click',()=>{$('stv2-player-drawer').hidden=true});$('stv2-retry').addEventListener('click',()=>{if(currentChannel){autoRetryCount=0;playChannel(currentChannel)}else status('اختر قناة أولاً.',true)});
$('stv2-epg-toggle').addEventListener('click',()=>{$('stv2-epg-panel').hidden=!$('stv2-epg-panel').hidden;updateEpgPanel()});
$('stv2-load-epg').addEventListener('click',()=>loadEpgUrl());$('stv2-epg-file-load').addEventListener('click',()=>loadEpgFile());
$('stv2-export-backup').addEventListener('click',exportBackup);$('stv2-import-backup').addEventListener('change',importBackup);
$('stv2-voice-search').addEventListener('click',voiceSearch);
$('stv2-x-save').checked=false;$('stv2-epg-url').value=localStorage.getItem('sharaf_tv_epg_url_v217')||'';
}
// Sharaf Sport v283: include the global M3U catalog cache as well as user playlists and satellite sources.
let sharafMatchHandoffRun=0;
async function sharafPlayMatchQueue(list,detail){
 const run=++sharafMatchHandoffRun,queue=list.slice(0,8);let success=false;
 window.__sharafMatchAutoFallback=true;
 try{
  for(let i=0;i<queue.length;i++){
   if(run!==sharafMatchHandoffRun)return;
   const channel=queue[i];if(!channel?.url)continue;
   status('تجربة '+channel.name+' ('+(i+1)+' من '+queue.length+')…');
   playChannel(channel);
   const result=await new Promise(resolve=>{
    const began=Date.now(),timer=setInterval(()=>{
     if(run!==sharafMatchHandoffRun||currentChannel?.id!==channel.id){clearInterval(timer);resolve('cancelled');return}
     if(channelStates[channel.id]==='playing'){clearInterval(timer);resolve('playing');return}
     if(channelStates[channel.id]==='failed'){clearInterval(timer);resolve('failed');return}
     if(Date.now()-began>32000){clearInterval(timer);resolve('timeout')}
    },400);
   });
   if(result==='playing'){success=true;status('بدأ بث '+channel.name+' وتم التحقق من وصول صورة الفيديو.');break}
   if(result==='cancelled')return;
  }
  if(!success&&run===sharafMatchHandoffRun)status('لم تنجح القنوات المطابقة المتاحة في بدء بث مصوّر. تحقق من صلاحية اشتراكك أو أضف قائمة M3U أخرى.',true);
 }finally{if(run===sharafMatchHandoffRun)window.__sharafMatchAutoFallback=false}
}
function sharafHandleMatchChannelSearch(detail){
 if(!document.getElementById('stv2-search'))throw new Error('واجهة تلفزيون شرف لم تكتمل بعد');
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').toLocaleLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g,' ').trim();
 const provider=normalize(detail.provider);
 const aliases={
  'bein sports':/(be\s*in|bein|بي\s*ان|بين\s*سبورت)/i,
  // TOD is the OTT service; its MENA sports offering is associated with beIN channels.
  // Match those channel names as candidates, but never claim they carry a specific fixture without confirmation.
  'tod':/(^|\s)tod($|\s)|be\s*in|bein|بي\s*ان|بين\s*سبورت/i,
  'ssc':/(^|\s)ssc($|\s)|اس\s*اس\s*سي/i,
  'dazn':/(^|\s)dazn($|\s)/i,
  'sky sports':/(sky\s*sports|سكاي\s*سبورت)/i,
  'tnt sports':/(tnt\s*sports|تي\s*ان\s*تي)/i
 };
 let globalCatalog=[];try{const saved=JSON.parse(localStorage.getItem('sharaf-tv-official-catalog-v2')||'null');if(Array.isArray(saved?.channels))globalCatalog=saved.channels}catch(err){console.warn('Sharaf global TV catalog cache',err)}
 const all=[...channels,...allKnownChannels(),...satelliteGuide,...globalCatalog],seen=new Set();
 const unique=all.filter(c=>c&&c.url&&!seen.has(c.url)&&seen.add(c.url));
 // Correct word-boundary and whitespace escapes are essential for SSC, Sky and Arabic provider names.
 const sportsRx=/(sport|sports|football|soccer|match|bein|\bssc\b|\bsky\b|tnt|eurosport|dazn|espn|abu dhabi|dubai sport|on time|الكأس|الرياضية|رياضة|سبورت|بي\s*ان|بين\s*سبورت|أبوظبي|دبي)/i;
 const alias=Object.entries(aliases).find(([key])=>provider===normalize(key));
 const rx=alias?.[1]||null;
 const channelText=c=>[c.name,c.group,c.language,c.provider,c.sourceList,c.epg,c.id].join(' ');
 // Match against active channels, every saved/imported M3U playlist, satellite entries and cached global catalogue.
 const candidates=unique.filter(c=>sportsRx.test(channelText(c))||(provider&&normalize(channelText(c)).includes(provider))||(rx&&rx.test(channelText(c))));
 const langRank=c=>{const x=String(c.language||'').toLowerCase(),n=String(c.name||'');return /arab|ara|العربية|عربي/i.test(x+' '+n)?0:/english|eng|الإنجليزية|انجليزي/i.test(x+' '+n)?1:2};
 const providerMatches=rx?candidates.filter(c=>rx.test(channelText(c))):provider?candidates.filter(c=>normalize(channelText(c)).includes(provider)):candidates;
 const ranked=providerMatches.slice().sort((a,b)=>Number(workingUrls.includes(b.url))-Number(workingUrls.includes(a.url))||langRank(a)-langRank(b));
 const names=[detail.home,detail.away].filter(Boolean).join(' × ');
 channels=ranked.length?ranked:candidates;activeViewMode='watchable';activeGroup='الكل';activeCountry='الكل';activeLanguage='الكل';activePlaylist='match-sources';channelRenderLimit=120;
 $('stv2-search').value='';$('stv2-group').value='الكل';$('stv2-country').value='الكل';$('stv2-language').value='الكل';
 $('stv2-list-title').textContent=ranked.length?'قنوات '+(detail.provider||'الناقلة')+' المطابقة':'خيارات قنوات المباريات';
 renderChannels();
 if(ranked.length){
  $('stv2-list-title').textContent='قنوات '+(detail.provider||'الناقلة')+' المتاحة';
  status('عُثر على '+ranked.length+' مصادر مطابقة. سيختبر المشغل القنوات بالتتابع، ولن يعتمد القناة إلا بعد وصول الصورة.');
  sharafPlayMatchQueue(ranked,detail);
 }else{
  status(candidates.length?'لم نعثر على قناة باسم '+(detail.provider||'الناقل')+' في قوائمك. عرضنا القنوات الرياضية البديلة؛ اختر قناة لتجربتها. لا يعني ظهورها أنها تنقل هذه المباراة تحديداً.':'لم نعثر على قناة رياضية ببث إنترنت في المصادر الحالية. أضف قائمة M3U أو بيانات اشتراكك ثم أعد المحاولة.',!candidates.length);
 }
 document.getElementById('television')?.scrollIntoView({behavior:'smooth',block:'start'});
}
renderShell();bind();renderPlaylists();
selectSatellite('world');
switchTab('world');
startWorldAutoRefresh(); setTimeout(refreshSavedM3ULists,4500); setInterval(refreshSavedM3ULists,6*60*60*1000);
})();
;(()=>{const clean=()=>{document.querySelectorAll('#television a[href*=prime2tv.com],#television a.stv2-prime-league-link').forEach(a=>{const n=document.createElement('span');n.className='stv2-prime-link-removed';n.textContent='روابط البث الخارجي غير مفعّلة داخل تلفزيون شرف';a.replaceWith(n);});};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',clean,{once:true});else clean();new MutationObserver(clean).observe(document.documentElement,{childList:true,subtree:true});})();
