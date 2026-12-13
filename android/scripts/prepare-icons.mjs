import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root=path.resolve('android');
const svg=path.resolve(root,'..','sharaf-app-icon.svg');
const res=path.join(root,'android','app','src','main','res');
if(!fs.existsSync(svg)) throw new Error('Sharaf app icon SVG is missing.');
if(!fs.existsSync(res)) throw new Error('Android resources are missing; run npx cap add android first.');
const sizes={ 'mipmap-mdpi':48,'mipmap-hdpi':72,'mipmap-xhdpi':96,'mipmap-xxhdpi':144,'mipmap-xxxhdpi':192 };
for(const [folder,size] of Object.entries(sizes)){
 const dir=path.join(res,folder);
 if(!fs.existsSync(dir)) continue;
 for(const name of ['ic_launcher.png','ic_launcher_round.png']){
  await sharp(svg).resize(size,size,{fit:'contain'}).png().toFile(path.join(dir,name));
 }
}
console.log('Generated Sharaf circular metallic launcher icons for Android mipmap densities.');
