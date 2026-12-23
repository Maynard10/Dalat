// Chuyển ảnh PNG gốc sang AVIF/WebP nhiều kích thước cho website. node images.mjs <thư mục render> [bản nháp]
import sharp from 'sharp';import fs from 'fs';import path from 'path';
const [,,src]=process.argv;const pub=path.resolve('../public/img');const W={sp:[320,640,820],cut:[320,640],canh:[640,960,1440,2000]};const jobs=[];const meta={};
const add=(f,dst,ws)=>{for(const w of ws)for(const [e,o] of[['avif',{quality:dst.startsWith('canh')?52:55,effort:4}],['webp',{quality:80}]]){const out=`${pub}/${dst}-${w}.${e}`;if(fs.existsSync(out)&&fs.statSync(out).mtimeMs>fs.statSync(f).mtimeMs)continue;jobs.push(async()=>{fs.mkdirSync(path.dirname(out),{recursive:true});await sharp(f).resize({width:w,withoutEnlargement:true}).toFormat(e,o).toFile(out)})}};
for(const [d,sub] of[['sp','sp'],['alt','sp'],['cut','cut'],['canh','canh']]){const p=`${src}/${d}`;if(!fs.existsSync(p))continue;for(const f of fs.readdirSync(p)){const id=f.replace(/\.cut|\.png|\.json/g,'');if(f.endsWith('.json')){meta[id]=JSON.parse(fs.readFileSync(`${p}/${f}`));continue}if(f.endsWith('.png'))add(`${p}/${f}`,`${sub}/${id}`,W[sub])}}
let i=0;await Promise.all(Array.from({length:6},async()=>{while(i<jobs.length)await jobs[i++]()}));
if(Object.keys(meta).length){const keep={};for(const k of['phong-khach','nha-bep','phong-tam','phong-ngu','san-vuon','cong-trinh'])if(meta[k])keep[k]=meta[k].hot;fs.writeFileSync('../src/data/hotspots.json',JSON.stringify(keep,null,1))}
console.log('ảnh:',jobs.length);
