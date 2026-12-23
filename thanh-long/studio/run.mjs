// node run.mjs product id1,id2|all [cut] [alt] | node run.mjs scene id1,id2|all
import {chromium} from 'playwright';import esbuild from 'esbuild';import fs from 'fs';import http from 'http';
const [,,kind,ids='all',...fl]=process.argv;const out=process.env.OUT||'raw';fs.mkdirSync(out,{recursive:true});
const js=(await esbuild.build({entryPoints:['entry.js'],bundle:true,format:'esm',write:false})).outputFiles[0].text;
const srv=http.createServer((q,r)=>{if(q.url==='/a.js'){r.setHeader('content-type','text/javascript');r.end(js)}else{r.setHeader('content-type','text/html');r.end('<!doctype html><meta charset=utf8><body style="margin:0"><script type=module src=/a.js></script>')}}).listen(4977);
const b=await chromium.launchPersistentContext(process.env.TEMP+'/tl/prof',{channel:'msedge',headless:true,args:['--js-flags=--max-old-space-size=8192','--use-angle='+(process.env.ANGLE||'d3d11'),'--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('C',m.text().slice(0,300)));
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction('window.OK');p.setDefaultTimeout(0);
const size=+(process.env.SIZE||900),samples=+(process.env.SAMPLES||260);
const list=ids==='all'?await p.evaluate(k=>Object.keys(k==='product'?S.models:scenes),kind):ids.split(',');
for(const id of list){for(const cut of kind==='product'&&fl.includes('both')?[false,true]:[fl.includes('cut')]){const alt=fl.includes('alt');const n=`${out}/${id}${cut?'.cut':''}${alt?'.alt':''}.png`;if(fl.includes('skip')&&fs.existsSync(n))continue;
 try{const r=await p.evaluate(([k,id,o])=>k==='product'?S.product(id,o):scenes[id](o),[kind,id,{cut,alt,size,samples}]);fs.writeFileSync(n,Buffer.from(r.url.split(',')[1],'base64'));if(r.meta)fs.writeFileSync(`${out}/${id}.json`,JSON.stringify(r.meta,null,1));console.log(id,cut?'cut':'',r.samples,r.ms+'ms')}catch(e){console.log('FAIL',id,e.message.slice(0,300))}}}
await b.close();srv.close();
