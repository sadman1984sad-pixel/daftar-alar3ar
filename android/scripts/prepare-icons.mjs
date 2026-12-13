import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const androidRoot=process.cwd();
const repoRoot=path.resolve(androidRoot,'..');
const source=path.join(repoRoot,'sharaf-founder-logo.png');
const res=path.join(androidRoot,'android','app','src','main','res');
if(!fs.existsSync(source)) throw new Error('Approved transparent founder logo is missing: '+source);
if(!fs.existsSync(res)) throw new Error('Android resources are missing; run npx cap add android first.');

// Preserve the approved silver circular founder mark and its transparency.
// Place it in the Android adaptive-icon safe area without redrawing or recoloring it.
async function makeIcon(size){
 const artworkSize=Math.round(size*0.72);
 const artwork=await sharp(source).resize(artworkSize,artworkSize,{fit:'contain'}).png().toBuffer();
 return sharp({create:{width:size,height:size,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
  .composite([{input:artwork,gravity:'centre'}]).png().toBuffer();
}
for(const size of [192,512]) fs.writeFileSync(path.join(repoRoot,`icon-sharaf-${size}.png`),await makeIcon(size));
const sizes={'mipmap-mdpi':48,'mipmap-hdpi':72,'mipmap-xhdpi':96,'mipmap-xxhdpi':144,'mipmap-xxxhdpi':192};
for(const [folder,size] of Object.entries(sizes)){
 const dir=path.join(res,folder);fs.mkdirSync(dir,{recursive:true});
 const png=await makeIcon(size);
 for(const name of ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png']) fs.writeFileSync(path.join(dir,name),png);
}
const adaptiveDir=path.join(res,'mipmap-anydpi-v26');fs.mkdirSync(adaptiveDir,{recursive:true});
const adaptive=`<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/sharaf_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>`;
fs.writeFileSync(path.join(adaptiveDir,'ic_launcher.xml'),adaptive);
fs.writeFileSync(path.join(adaptiveDir,'ic_launcher_round.xml'),adaptive);
const valuesDir=path.join(res,'values');fs.mkdirSync(valuesDir,{recursive:true});
fs.writeFileSync(path.join(valuesDir,'sharaf_launcher_colors.xml'),`<?xml version="1.0" encoding="utf-8"?>
<resources><color name="sharaf_launcher_background">#00000000</color></resources>`);
console.log('Regenerated transparent PWA and Android icons from the approved silver circular founder logo.');
