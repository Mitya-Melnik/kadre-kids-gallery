import {mkdir,readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const entries=JSON.parse(await readFile(new URL('../docs/family-preview-sources.json',import.meta.url),'utf8'));
await mkdir('public/family-preview',{recursive:true});
for(const p of entries){const dest='public/family-preview/'+p.id+'.jpg';execFileSync('curl',['--fail','--location','--silent','--show-error','--retry','1','--connect-timeout','10','--max-time','30',p.url,'-o',dest],{stdio:'inherit'});const b=await readFile(dest);if(b.length<5000||b[0]!==255||b[1]!==216)throw Error('Invalid JPEG '+p.id);console.log(p.id,b.length);}
