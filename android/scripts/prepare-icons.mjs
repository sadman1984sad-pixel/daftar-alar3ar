import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const androidRoot=process.cwd();
const repoRoot=path.resolve(androidRoot,'..');
const svg=path.join(repoRoot,'sharaf-app-icon.svg');
const res=path.join(androidRoot,'android','app','src','main','res');
if(!fs.existsSync(svg)) throw new Error('Sharaf app icon SVG is missing: '+svg);
if(!fs.existsSync(res)) throw new Error('Android resources are missing; run npx cap add android first.');

// Regenerate both PWA icons from the single approved Sharaf icon source.
// This prevents the manifest from continuing to serve stale legacy PNGs.
for(const size of [192,512]){
 const png=await sharp(svg).resize(size,size,{fit:'contain'}).png().toBuffer();
 fs.writeFileSync(path.join(repoRoot,`icon-sharaf-${size}.png`),png);
}

// Regenerate legacy launcher PNGs at every Android density.
const sizes={ 'mipmap-mdpi':48,'mipmap-hdpi':72,'mipmap-xhdpi':96,'mipmap-xxhdpi':144,'mipmap-xxxhdpi':192 };
for(const [folder,size] of Object.entries(sizes)){
 const dir=path.join(res,folder);
 fs.mkdirSync(dir,{recursive:true});
 const png=await sharp(svg).resize(size,size,{fit:'contain'}).png().toBuffer();
 for(const name of ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png']){
  fs.writeFileSync(path.join(dir,name),png);
 }
}

// Explicit adaptive-icon resources ensure Android 8+ uses the regenerated artwork,
// instead of a stale default Capacitor foreground asset.
const adaptiveDir=path.join(res,'mipmap-anydpi-v26');
fs.mkdirSync(adaptiveDir,{recursive:true});
const adaptive=(round)=>`<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/sharaf_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
fs.writeFileSync(path.join(adaptiveDir,'ic_launcher.xml'),adaptive(false));
fs.writeFileSync(path.join(adaptiveDir,'ic_launcher_round.xml'),adaptive(true));
const valuesDir=path.join(res,'values');
fs.mkdirSync(valuesDir,{recursive:true});
fs.writeFileSync(path.join(valuesDir,'sharaf_launcher_colors.xml'),`<?xml version="1.0" encoding="utf-8"?>
<resources><color name="sharaf_launcher_background">#020817</color></resources>
`);

console.log('Verified Sharaf SVG regenerated PWA 192/512 icons, all Android density icons, and Android adaptive launcher resources.');
