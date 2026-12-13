import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const androidRoot=process.cwd();
const svg=path.resolve(androidRoot,'..','sharaf-app-icon.svg');
const res=path.join(androidRoot,'android','app','src','main','res');
if(!fs.existsSync(svg)) throw new Error('Sharaf app icon SVG is missing: '+svg);
if(!fs.existsSync(res)) throw new Error('Android resources are missing; run npx cap add android first.');
const sizes={ 'mipmap-mdpi':48,'mipmap-hdpi':72,'mipmap-xhdpi':96,'mipmap-xxhdpi':144,'mipmap-xxxhdpi':192 };
for(const [folder,size] of Object.entries(sizes)){
 const dir=path.join(res,folder);
 fs.mkdirSync(dir,{recursive:true});
 const png=await sharp(svg).resize(size,size,{fit:'contain'}).png().toBuffer();
 for(const name of ['ic_launcher.png','ic_launcher_round.png']){
  fs.writeFileSync(path.join(dir,name),png);
 }
}
console.log('Generated Sharaf launcher icons for Android mipmap densities.');
