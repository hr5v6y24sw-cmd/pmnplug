import * as fs from 'node:fs/promises';
import {batch,load} from './import-burberry.mjs';
const root=new URL('../',import.meta.url);
await fs.mkdir(new URL('source-snapshots/',root),{recursive:true});
const index=await (await fetch('https://es.burberry.com/sitemap-es.xml')).text();
const maps=[...index.matchAll(/<loc>([^<]*product-detail-pages[^<]*)<\/loc>/g)].map(m=>m[1]);
const urls=[...new Set((await Promise.all(maps.map(async u=>[...(await (await fetch(u)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])))).flat())];
await fs.writeFile(new URL('source-snapshots/burberry-urls.json',root),JSON.stringify(urls));
let failures=[];for(let i=0;i<urls.length;i+=100){const s=await batch(urls,i,Math.min(i+100,urls.length));failures.push(...s.failed.map(p=>p.url));console.log(JSON.stringify({checked:Math.min(i+100,urls.length),total:urls.length,...s}));}
if(failures.length)console.log(JSON.stringify({retry:await batch(failures,0,failures.length)}));
console.log(JSON.stringify({saved:(await load()).length}));
