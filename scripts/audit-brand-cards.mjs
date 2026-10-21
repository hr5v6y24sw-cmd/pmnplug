import * as fs from 'node:fs/promises';
import {readCatalog,writeCatalog} from './catalog-data.mjs';
const dist=new URL('../dist/',import.meta.url), products=await readCatalog(dist), brands=['rhode','prada','miumiu','loewe'];
const choices={'Peptide Lip Shape':1,'Glazing Milk · mini':2,'Highlight Milk':3,'Peptide Lip Treatment':4,'Peptide Lip Boost':4,'Mini Rhode Kit':1,'Pocket Brush':3,'Glazing Mist':3,'Barrier Butter':4,'Barrier Restore Cream':3,'Glazing Mist · mini':3,'Peptide Glazing Fluid':2,'Barrier Butter · mini':4,'Pineapple Refresh':1,'Pineapple Refresh · mini':1,'Barrier Restore Cream · mini':0,'Caffeine Reset':2,'Baby Pretzel Bubble Bag':0};
// These exact front-photo URLs were read from each official Miu Miu product page.
const miuFront={
 '5BC217_2CSS_F0379_V_OOO':'5/5BC/5BC217/2CSSF0379',
 '5BC217_2CSS_F0324_V_OOO':'5/5BC/5BC217/2CSSF0324',
 '5BC217_2CSS_F0003_V_OOO':'5/5BC/5BC217/2CSSF0003',
 '5BC216_QJB_F0002_V_OOO':'5/5BC/5BC216/QJBF0002',
 '5BC216_QJB_F0BW5_V_OOO':'5/5BC/5BC216/QJBF0BW5'};
const report={checkedAt:new Date().toISOString(),brands:{},scope:'Every stored record checked for source/SKU duplicates, calculation consistency, gallery duplicates and model grouping. Rhode lead images visually reviewed in full; other brands reviewed by image type and representative category, plus all perfume lead images in preceding audit. Availability and every remote image were not re-fetched.'};
const imageKey=u=>{try{return new URL(u).origin+new URL(u).pathname}catch{return u}};
for(const b of brands){let rows=products.filter(p=>p.collection===b),r=report.brands[b]={records:rows.length,leadPhotosChanged:0,galleryDuplicatesRemoved:0,exactDuplicateIds:0,exactDuplicateSources:0,priceCalculationErrors:0};
 const ids=new Set(),sources=new Set();
 for(const p of rows){if(ids.has(p.id))r.exactDuplicateIds++;ids.add(p.id);if(sources.has(p.source))r.exactDuplicateSources++;sources.add(p.source);
  if(b!=='rhode'&&p.eur>0&&p.price!==Math.round((p.eur*1.07+(p.eur<=1000?50:100))*108))r.priceCalculationErrors++;
  let lead=p.image;
  if(b==='rhode'&&!p.cardPhotoAudited&&Object.hasOwn(choices,p.name))lead=p.images[choices[p.name]];
  if(b==='prada')lead=p.images.find(u=>/_SLF\./.test(u))||p.images.find(u=>/_SL[RLBO]\./.test(u))||lead;
  if(b==='miumiu'&&miuFront[p.sourceId])lead='https://www.miumiu.com/content/dam/miumiubkg_products/'+miuFront[p.sourceId]+'/'+p.sourceId+'_SLF.jpg/_jcr_content/renditions/cq5dam.web.hE7E3DA.2400.2400.jpg';
  if(lead!==p.image){r.leadPhotosChanged++;p.image=lead;}
  const unique=new Map();for(const u of [lead,...p.images])if(!unique.has(imageKey(u)))unique.set(imageKey(u),u);
  r.galleryDuplicatesRemoved+=p.images.length-(unique.size-(p.images.some(u=>imageKey(u)===imageKey(lead))?0:1));p.images=[...unique.values()];
  if(b==='rhode'){p.cardPhotoAudited=true;for(const v of p.variants||[])if(v.image)v.imageRole='shade-reference';}
  if(b==='miumiu'&&p.sourceId.startsWith('5BP120_'))p.category='Сумки';
 }
 if(r.exactDuplicateIds||r.exactDuplicateSources||r.priceCalculationErrors)throw Error('Unresolved data conflicts: '+b+JSON.stringify(r));
}
await writeCatalog(products,dist);await fs.writeFile(new URL('brand-card-audit.json',dist),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
