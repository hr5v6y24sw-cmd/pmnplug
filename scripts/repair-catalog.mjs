import * as fs from 'node:fs/promises';
import {readCatalog,writeCatalog} from './catalog-data.mjs';
import {modelKey,perfumeFamily} from './catalog-models.mjs';
import {classifyBeauty} from './classify-beauty.mjs';
const root=new URL('../',import.meta.url),dist=new URL('dist/',root),snap=new URL('source-snapshots/qa/',root);
await fs.mkdir(snap,{recursive:true});
let products=await readCatalog(dist),before=products.length;
const bottles=products.filter(p=>p.collection==='lv'&&/^LP/.test(p.sourceId)&&p.beautyKind==='perfume');
const excluded=[];
products=products.filter(p=>{if(p.collection!=='lv'||p.beautyKind!=='perfume'||!/^LS/.test(p.sourceId))return true;const family=perfumeFamily(p).replace(/-bottle$/,'');let target=bottles.find(q=>perfumeFamily(q)===family+'-bottle');if(!target)return true;target.aliasIds=[...new Set([...(target.aliasIds||[]),p.id])];excluded.push({id:p.id,name:p.name,source:p.source,redirectTo:target.id,reason:'Personalisation/artwork entry; actual perfume bottle retained'});return false;});
const extra=JSON.parse(await fs.readFile(new URL('source-snapshots/lv-accessory-prices-extra.json',root),'utf8'));
let addedPrices=0;
for(const row of extra){let p=products.find(p=>p.collection==='lv'&&p.sourceId===row.id);if(!p||!(row.eur>0))continue;if(!(p.price>0))addedPrices++;p.eur=p.old=row.eur;p.price=p.maxPrice=Math.round((row.eur*1.07+(row.eur<=1000?50:100))*108);p.priceMode='calculated';p.priceSource='official-indexed-page';p.priceCheckedAt=row.checkedAt;p.detailStatus='listing-only';if(row.indexedAvailability==='not available')p.available=false;}
const more=JSON.parse(await fs.readFile(new URL('source-snapshots/farfetch-expanded.json',root),'utf8'));let farfetchAdded=0;
for(const p of more){if(products.some(q=>q.id===p.id))continue;p.collection='farfetch';p.department=p.department==='Женское'?'Female':p.department==='Мужское'?'Male':p.department;p.departments=(p.departments||[p.department]).map(d=>d==='Женское'?'Female':d==='Мужское'?'Male':d);p.variants??=[];p.descriptionLines??=[];p.sizes??=[];p.price=p.maxPrice=Math.round((p.eur*1.07+(p.eur<=1000?50:100))*108);p.priceMode='calculated';p.old??=p.eur;products.push(classifyBeauty(p));farfetchAdded++;}
for(const p of products){p.modelKey=modelKey(p);if(p.collection==='lv'&&p.beautyKind==='perfume'){if(p.sourceId==='LP0457')p.searchAliases=['moon tale','монтел','мун тейл','мон тейл'];if(p.sourceId==='LP0455')p.searchAliases=['tea storm','rain tea','tea rain','ти рейн','рейн ти','ти сторм'];if(p.sourceId==='LP0456')p.searchAliases=['ink mark','инк марк'];}}
// Preserve source SKUs and their prices; remove repeated model cards only in the grid.
const groups=new Map();for(const p of products){if(!groups.has(p.modelKey))groups.set(p.modelKey,[]);groups.get(p.modelKey).push(p.id);}
const report={checkedAt:new Date().toISOString(),sourceRecordsChecked:before,sourceRecordsAfter:products.length,exactDuplicateIds:products.length-new Set(products.map(p=>p.id)).size,excludedArtworkEntries:excluded,models:groups.size,variantGroups:[...groups.values()].filter(g=>g.length>1).length,variantsGrouped:products.length-groups.size,accessoryPricesAdded:addedPrices,farfetchAdded,farfetchTotal:products.filter(p=>p.collection==='farfetch').length,scope:'All records checked by source identity, model family, image URL and available variant attributes; colour/size/format records retained inside model options, not discarded.'};
await writeCatalog(products,dist);await fs.writeFile(new URL('catalog-audit.json',dist),JSON.stringify(report,null,2));await fs.writeFile(new URL('variant-groups.json',snap),JSON.stringify([...groups].filter(([,v])=>v.length>1),null,2));console.log(JSON.stringify(report));
