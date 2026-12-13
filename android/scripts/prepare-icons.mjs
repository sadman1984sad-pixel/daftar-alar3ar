import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root=process.cwd();
const svg=path.resolve(root,'..','sharaf-app-icon.svg');
const res=path.join(root,'android','app','src','main','res');
if(!fs.existsSync(svg)) throw new Error('Sharaf app icon SVG is missing: '+svg);
if(!fs.existsSync(res)) throw new Error('Android resources are missing; run npx cap add android first.');

const sizes={ 'mipmap-mdpi':48,'mipmap-hdpi':72,'mipmap-xhdpi':96,'mipmap-xxhdpi':144,'mipmap-xxxhdpi':192 };
for(const [folder,size] of Object.entries(sizes)){
  const dir=path.join(res,folder);
  fs.mkdirSync(dir,{recursive:true});
  const full=await sharp(svg).resize(size,size,{fit:'contain'}).png().toBuffer();
  const foreground=await sharp(svg).resize(Math.round(size*.68),Math.round(size*.68),{fit:'contain'}).extend({
    top:Math.round(size*.16),bottom:Math.round(size*.16),left:Math.round(size*.16),right:Math.round(size*.16),
    background:{r:0,g:0,b:0,alpha:0}
  }).png().toBuffer();
  fs.writeFileSync(path.join(dir,'ic_launcher.png'),full);
  fs.writeFileSync(path.join(dir,'ic_launcher_round.png'),full);
  fs.writeFileSync(path.join(dir,'ic_launcher_foreground.png'),foreground);
}

const values=path.join(res,'values');
fs.mkdirSync(values,{recursive:true});
fs.writeFileSync(path.join(values,'ic_launcher_background.xml'),
  '<?xml version="1.0" encoding="utf-8"?>\\n<resources><color name="ic_launcher_background">#020B1C</color></resources>\\n');
console.log('Generated legacy and adaptive Sharaf launcher icon assets for all Android densities.');
