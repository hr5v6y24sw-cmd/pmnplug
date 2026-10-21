import * as fs from 'node:fs/promises';
import {readCatalog,writeCatalog} from './catalog-data.mjs';
import {classifyBeauty} from './classify-beauty.mjs';
const root=new URL('../',import.meta.url),dist=new URL('dist/',root),snap=new URL('source-snapshots/new-brands/',root);
const old=await readCatalog(dist),keys=['prada','miumiu','longchamp','loewe','farfetch'];
let incoming=[];
for(const key of keys){let raw=JSON.parse(await fs.readFile(key==='farfetch'?new URL('source-snapshots/farfetch-products.json',root):new URL(key+'-products.json',snap),'utf8'));for(const p of raw){p.collection=key;p.department=p.department==='Женское'?'Female':p.department;p.departments=(p.departments||[p.department]).map(d=>d==='Женское'?'Female':d);p.variants??=[];p.sizes??=[];p.descriptionLines??=[];if(p.eur>0){p.price=p.maxPrice=Math.round((p.eur*1.07+(p.eur<=1000?50:100))*108);p.priceMode='calculated';p.old??=p.eur;}else{p.price=p.maxPrice=null;p.priceMode='request';}if(key==='farfetch'){p.priceCheckedAt=p.checkedAt;p.priceSource='official-indexed-page';p.priceIsFrom=!!p.isFromPrice;}if(key==='prada'){p.images=p.images.map(img=>img.endsWith('.jpg')?img+'/_jcr_content/renditions/cq5dam.web.hebebed.800.800.jpg':img);p.image=p.images[0];}if(/gafas|sunglasses|eyewear/i.test(p.name))p.category='Очки';incoming.push(classifyBeauty(p));}}
const combined=[...old.filter(p=>!keys.includes(p.collection)),...incoming];
if(new Set(combined.map(p=>p.id)).size!==combined.length)throw Error('Duplicate ids');
await writeCatalog(combined,dist);
const jobLog=JSON.parse(await fs.readFile(new URL('import-status.json',snap),'utf8'));const jobs=[...new Map(jobLog.filter(j=>!j.url.includes('/page/-')).map(j=>[j.url,j])).values()];
const status={};for(const key of keys){let rows=incoming.filter(p=>p.collection===key);status[key]={products:rows.length,withPrices:rows.filter(p=>p.price>0).length,withImages:rows.filter(p=>p.imageStatus!=='missing-source').length,complete:false,detailsComplete:false,availabilityVerified:false,scope:key==='farfetch'?'12 individually verified indexed product pages; selected bag examples, not full Farfetch catalog':'Selected main women/men categories and their public pagination; category and colour variants may be incomplete',categories:jobs.filter(j=>j.brand===key),blocker:key==='farfetch'?'Direct Farfetch catalog access returned HTTP 403; only individually indexed product pages were used':null};}
await fs.writeFile(new URL('source-snapshots/new-brand-status.json',root),JSON.stringify(status,null,2));
console.log(JSON.stringify({added:incoming.length,counts:Object.fromEntries(keys.map(k=>[k,status[k].products])),total:combined.length}));
