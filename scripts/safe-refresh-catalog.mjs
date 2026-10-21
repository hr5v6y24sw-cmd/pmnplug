// Merge fresh, exact-identity observations. Never infer deletion from absence.
import * as fs from 'node:fs/promises';
import {readCatalog,writeCatalog} from './catalog-data.mjs';
import {classifyBeauty} from './classify-beauty.mjs';
import {modelKey} from './catalog-models.mjs';
const root=new URL('../',import.meta.url),dist=new URL('dist/',root),snap=new URL('source-snapshots/',root);
const read=async p=>JSON.parse(await fs.readFile(new URL(p,root),'utf8'));
const baseline=await readCatalog(dist),before=structuredClone(baseline),byId=new Map(baseline.map(p=>[p.id,p]));
const status=await read('dist/catalog-status.json'),pricing=structuredClone(status.pricing);
const since=Date.parse(process.argv.find(a=>a.startsWith('--since='))?.slice(8));
if(!Number.isFinite(since))throw Error('Explicit fresh observation cutoff required');
const fresh=p=>Date.parse(p.checkedAt)>=since;
const rub=eur=>Math.round((eur*(1+pricing.commission)+(eur>1000?pricing.buyoutAbove1000:pricing.buyoutUpTo1000))*pricing.rate);
const observations=[];
try{
  for(const p of await read('source-snapshots/dg-products.json'))if(fresh(p)&&byId.has(p.id))observations.push({
    id:p.id,source:p.source,checkedAt:p.checkedAt,scope:'exact-product-page',collection:'dg',
    fields:{eur:p.eur,old:p.old,images:p.images,variants:p.variants}
  });
}catch(e){if(e.code!=='ENOENT')throw e;}
for(const brand of ['prada','miumiu','longchamp','loewe']){
  try{for(const p of await read('source-snapshots/new-brands/'+brand+'-products.json'))if(fresh(p))observations.push({id:p.id,source:p.source,checkedAt:p.checkedAt,scope:'listing',newProduct:p,fields:{eur:p.eur,old:p.old,images:p.images,sourceColor:p.color}});}catch(e){if(e.code!=='ENOENT')throw e;}
}
try{for(const p of await read('source-snapshots/balenciaga-products.json'))if(fresh(p))observations.push({id:p.id,source:p.source,checkedAt:p.checkedAt,scope:'listing',newProduct:p,fields:{eur:p.eur,old:p.old,images:p.images,sourceColor:p.color,...(p.available===true?{available:true}:{})}});}catch(e){if(e.code!=='ENOENT')throw e;}
try{for(const file of await fs.readdir(new URL('burberry/',snap))){const p=await read('source-snapshots/burberry/'+file);if(p.unavailable||!fresh(p))continue;observations.push({id:p.id,source:p.source,checkedAt:p.checkedAt,scope:'product-page',newProduct:p,fields:{eur:p.eur,old:p.old,images:p.images,sourceColor:p.color,variants:p.variants,available:p.available}});}}catch(e){if(e.code!=='ENOENT')throw e;}
const errors=[];
for(const file of ['page-observations-complete.jsonl','rhode-observations.jsonl','finds-observations.jsonl']){
 try{for(const line of (await fs.readFile(new URL(file,snap),'utf8')).trim().split('\n').filter(Boolean)){const o=JSON.parse(line);if(!fresh(o))continue;if(o.verified){const origin=byId.get(o.id);const region={lv:'/esp-es/',farfetch:'/es/',rimowa:'/es/es/',vancleef:'/es/en/'}[origin?.collection];const resolved=new URL(o.resolvedUrl||o.source);if(resolved.hostname!==new URL(o.source).hostname||(region&&!resolved.pathname.startsWith(region)))errors.push({id:o.id,source:o.source,error:'Source redirected outside the Spain storefront'});else observations.push(o);}else errors.push({id:o.id,source:o.source,error:o.error});}}catch(e){if(e.code!=='ENOENT')throw e;}
}
const originalIds=new Set(baseline.map(p=>p.id)),aliases=new Set(baseline.flatMap(p=>p.aliasIds||[]));
const identity=new Set(baseline.map(p=>(p.collection||'dg')+':'+(p.sourceId||p.id)));
const checked=new Set(),added=[],changed=[],quarantined=[],manualRetained=[];
const expectedMax=p=>p.variants?.length&&p.variants.every(v=>v.eur>0)?Math.max(...p.variants.map(v=>rub(v.eur))):p.eur>0?rub(p.eur):null;
const expectedPrice=p=>p.variants?.length&&p.variants.every(v=>v.eur>0)?Math.min(...p.variants.map(v=>rub(v.eur))):p.eur>0?rub(p.eur):null;
const unavailable=p=>p?.available===false||p?.inStock===false||p?.availability==='unavailable-online';
const availabilityCandidates=observations.filter(o=>o.fields.available===false&&!unavailable(byId.get(o.id))); 
const stockGuard=availabilityCandidates.length>Math.max(100,baseline.length*0.01);
for(const o of observations){
 const f=o.fields;let p=byId.get(o.id);
 if(p&&o.newProduct&&(p.sourceId||p.id)!==(o.newProduct.sourceId||o.newProduct.id))throw Error('Source identity mismatch '+o.id);
 if(!p){
  const n=o.newProduct;if(!n||aliases.has(o.id)||identity.has((n.collection||'dg')+':'+(n.sourceId||n.id)))continue;
  if(!(n.eur>0)||!n.images?.length||!n.source?.startsWith('https://'))continue;
  p=classifyBeauty(structuredClone(n));p.price=p.maxPrice=rub(p.eur);p.priceMode='calculated';p.modelKey=modelKey(p);
  byId.set(p.id,p);baseline.push(p);identity.add((p.collection||'dg')+':'+(p.sourceId||p.id));added.push(p.id);
 }
 if(Object.keys(p).some(k=>/manual|override/i.test(k)&&p[k])){manualRetained.push(p.id);continue;}
 const old=structuredClone(p),request=p.priceMode==='request'&&(p.collection==='rhode'||p.eur>0),auto=p.price===expectedPrice(p)&&(p.maxPrice==null||p.maxPrice===expectedMax(p))&&(p.variants||[]).every(v=>v.price==null||v.price===rub(v.eur))&&!p.priceEstimated;
 const touched=[];
 if(Number.isFinite(f.eur)&&f.eur>0){
  if(auto||request||!originalIds.has(p.id)){
   p.eur=f.eur;if(!request){p.price=rub(f.eur);p.maxPrice=p.price;p.priceMode='calculated';}
  }else if(p.eur!==f.eur)manualRetained.push(p.id);
  if(Number.isFinite(f.old)&&f.old>0)p.old=f.old;
  p.sourcePriceEur=f.eur;p.priceCheckedAt=o.checkedAt;touched.push('price');
 }
 if(Array.isArray(f.variants)&&!(stockGuard&&f.available===false)){
  const variants=f.variants.map(v=>({...v,price:request?null:rub(v.eur)}));
  if(variants.every(v=>v.sku&&v.eur>0)){
   if(auto||request){p.variants=variants;p.sizes=variants.filter(v=>v.available!==false).map(v=>v.size).filter(Boolean);const priced=variants.filter(v=>v.available!==false);if(!request&&priced.length){p.price=Math.min(...priced.map(v=>v.price));p.maxPrice=Math.max(...priced.map(v=>v.price));}if(o.collection==='dg'){p.sourceVariantsCheckedAt=o.checkedAt;p.availabilityMode='listed-in-source-catalog';}touched.push('variants');}
  }
 }
 if(f.variantObservations?.length){
  for(const v of f.variantObservations){const ov=p.variants?.find(q=>q.sku===v.sku&&q.size===v.size);if(!ov)continue;ov.eur=v.eur;if(!request&&auto)ov.price=rub(v.eur);if(typeof v.available==='boolean')ov.availability='https://schema.org/'+(v.available?'InStock':'OutOfStock');ov.checkedAt=o.checkedAt;}
  p.sizes=p.variants.filter(v=>!/(?:OutOfStock|SoldOut|Discontinued)$/.test(v.availability||'')).map(v=>v.size).filter(Boolean);
  p.variantCheckedAt=o.checkedAt;touched.push('variant-offers');
 }
 if(Array.isArray(f.images)&&f.images.length){
  const imgs=[...new Set(f.images.filter(u=>u.startsWith('https://')))];
  // Preserve the selected lead photograph and manual bottle/format corrections.
  if(imgs.length){p.images=[...new Set([p.image,...imgs].filter(Boolean))];p.photoCheckedAt=o.checkedAt;touched.push('images');}
 }
 if(f.sourceColor){p.sourceColor=f.sourceColor;touched.push('sourceColor');}
 if(typeof f.available==='boolean'){
  if(stockGuard&&f.available===false)quarantined.push({id:p.id,field:'available',reason:'Mass stock-loss guard'});
  else{p.available=f.available;p.inStock=f.available;p.availability=f.available?'available-online':'unavailable-online';p.availabilityCheckedAt=o.checkedAt;touched.push('availability');}
 }
 if(touched.length){p.checkedAt=o.checkedAt;p.sourceCheckedFields=[...new Set(touched)];p.verificationScope=o.scope;checked.add(p.id);}
 const diff=Object.keys(p).filter(k=>!['checkedAt','priceCheckedAt','photoCheckedAt','variantCheckedAt','sourceCheckedFields','verificationScope','availabilityCheckedAt'].includes(k)&&JSON.stringify(p[k])!==JSON.stringify(old[k]));
 if(diff.length)changed.push({id:p.id,fields:diff});
}
if(baseline.length<before.length)throw Error('Catalog shrink blocked');
if(new Set(baseline.map(p=>p.id)).size!==baseline.length)throw Error('Duplicate IDs');
for(const p of before){const next=byId.get(p.id);if(!next)throw Error('Existing product lost');if(!checked.has(p.id)&&JSON.stringify(next)!==JSON.stringify(p))throw Error('Unverified product changed: '+p.id);}
if(JSON.stringify(pricing)!==JSON.stringify(status.pricing))throw Error('Pricing configuration changed');
const originalMap=new Map(before.map(p=>[p.id,p]));
const priceChanges=baseline.filter(p=>originalMap.has(p.id)&&p.price!==originalMap.get(p.id).price);
const priceFilled=priceChanges.filter(p=>!(originalMap.get(p.id).price>0));
const numericPriceChanges=priceChanges.filter(p=>originalMap.get(p.id).price>0);
const becameUnavailable=baseline.filter(p=>p.available===false&&originalMap.has(p.id)&&!unavailable(originalMap.get(p.id)));
const unresolvedErrors=[...new Map(errors.filter(e=>!checked.has(e.id)).map(e=>[e.id,e])).values()];
const report={checkedAt:new Date().toISOString(),totalBefore:before.length,totalAfter:baseline.length,checkedExisting:[...checked].filter(id=>originalIds.has(id)).length,added:added.length,priceChanged:numericPriceChanges.length,priceFilled:priceFilled.length,becameUnavailable:becameUnavailable.length,observations:observations.length,failedPages:unresolvedErrors.length,unchangedDatesPreserved:true,removed:0,pricingPreserved:pricing,manualRetained:[...new Set(manualRetained)],quarantined,byCollection:Object.fromEntries([...new Set(baseline.map(p=>p.collection||'dg'))].map(c=>{const rows=baseline.filter(p=>(p.collection||'dg')===c);return[c,{total:rows.length,checked:rows.filter(p=>checked.has(p.id)&&originalIds.has(p.id)).length,added:rows.filter(p=>!originalIds.has(p.id)).length}]})),priceChanges:priceChanges.map(p=>({id:p.id,name:p.name,old:originalMap.get(p.id).price,price:p.price,source:p.source,url:'https://pmnplug.com/#product='+encodeURIComponent(p.id)})),addedExamples:added.slice(0,12).map(id=>({id,url:'https://pmnplug.com/#product='+encodeURIComponent(id)})),unverifiedSources:[{collection:'cartier',reason:'HTTP 403 on product and public index configuration'}],errors:unresolvedErrors};
await fs.writeFile(new URL('pre-refresh-catalog.json',snap),JSON.stringify(before));
await writeCatalog(baseline,dist);
status.products=baseline.length;status.models=new Set(baseline.map(p=>p.modelKey||p.id)).size;status.images=baseline.reduce((n,p)=>n+(p.images?.length||0),0);status.withSizes=baseline.filter(p=>p.sizes?.length).length;
for(const [c,stats]of Object.entries(report.byCollection)){status.collections[c]??={};Object.assign(status.collections[c],{products:stats.total,models:new Set(baseline.filter(p=>(p.collection||'dg')===c).map(p=>p.modelKey||p.id)).size});}
status.lastRefresh={checkedAt:report.checkedAt,checkedExisting:report.checkedExisting,totalBefore:report.totalBefore,totalAfter:report.totalAfter,added:report.added,priceChanged:report.priceChanged,priceFilled:report.priceFilled,becameUnavailable:report.becameUnavailable,complete:false,report:'catalog-refresh-report.json'};
// Keep the old all-catalog checkedAt: this refresh has explicitly partial coverage.
await fs.writeFile(new URL('catalog-status.json',dist),JSON.stringify(status,null,2));
await fs.writeFile(new URL('catalog-refresh-report.json',dist),JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,priceChanges:report.priceChanges.slice(0,10),errors:errors.slice(0,5)}));
