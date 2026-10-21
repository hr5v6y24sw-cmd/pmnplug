import {readCatalog,writeCatalog} from './catalog-data.mjs';
import * as fs from 'node:fs/promises';
import {load} from './import-burberry.mjs';
import {classifyBeauty} from './classify-beauty.mjs';
import {modelKey} from './catalog-models.mjs';
const root=new URL('../',import.meta.url),dist=new URL('dist/',root);
const existing=await readCatalog(dist);
const retained=existing.filter(p=>p.collection!=='burberry');
const order=['Сумки','Одежда','Обувь','Аксессуары','Очки','Красота','Дом'];
const burberry=(await load()).map(p=>{let ds=p.departments.filter(d=>d!=='Unisex'||p.departments.length===1).map(d=>d==='Newborn Female'?'Children':d);if(ds.length===1&&ds[0]==='Unisex'&&p.sizes.some(s=>/^\d+[YM]$/.test(s)))ds=['Children'];if(/slide|clog|espadrille|slipper/i.test(p.nameEn))p.category='Обувь';return {...p,departments:[...new Set(ds)],department:ds[0]};}).sort((a,b)=>Number(b.available)-Number(a.available)||order.indexOf(a.category)-order.indexOf(b.category)||a.name.localeCompare(b.name,'es')||a.id.localeCompare(b.id));
const products=[...retained.filter(p=>!p.collection),...burberry,...retained.filter(p=>p.collection)].map(classifyBeauty).map(p=>({...p,modelKey:modelKey(p)}));
if(new Set(products.map(p=>p.id)).size!==products.length)throw Error('Duplicate product IDs');
if(products.some(p=>!p.image||!p.images.length||(!(p.price>0)&&p.priceMode!=='request')))throw Error('Invalid product');
await writeCatalog(products,dist);
const urls=JSON.parse(await fs.readFile(new URL('source-snapshots/burberry-urls.json',root),'utf8'));
const cached=await fs.readdir(new URL('source-snapshots/burberry/',root));
const status={checkedAt:new Date().toISOString(),products:products.length,detailsVerified:products.filter(p=>p.detailStatus==='verified').length,withSizes:products.filter(p=>p.sizes.length).length,images:products.reduce((n,p)=>n+p.images.length,0),collections:{dg:{products:products.filter(p=>!p.collection).length},burberry:{sitemapUrls:urls.length,checkedPages:cached.length,products:burberry.length,available:burberry.filter(p=>p.available).length,unavailablePages:cached.length-burberry.length,failedPages:urls.length-cached.length},lv:{products:products.filter(p=>p.collection==='lv').length,complete:false,scope:'First 120 women bags; product-list photos and EUR prices; detail variants and stock not verified; page 6 returned page-not-found'}},rhodePricing:'quote on request',pricing:{rate:108,commission:0.07,buyoutUpTo1000:50,buyoutAbove1000:100,deliveryIncluded:false}};
try{status.collections.lv=JSON.parse(await fs.readFile(new URL('source-snapshots/lv-import-status.json',root),'utf8'));}catch{}
try{status.collections.balenciaga=JSON.parse(await fs.readFile(new URL('source-snapshots/balenciaga-status.json',root),'utf8'));}catch{}
try{Object.assign(status.collections,JSON.parse(await fs.readFile(new URL('source-snapshots/new-brand-status.json',root),'utf8')));}catch{}
status.beauty={products:products.filter(p=>p.beautyKind).length,perfumes:products.filter(p=>p.beautyKind==='perfume').length};
status.collections.rhode={products:products.filter(p=>p.collection==='rhode').length,options:products.filter(p=>p.collection==='rhode').reduce((n,p)=>n+p.variants.length,0),priceMode:'request'};
for(const [key,details]of Object.entries(status.collections)){const rows=products.filter(p=>(p.collection||'dg')===key);details.products=rows.length;details.models=new Set(rows.map(p=>p.modelKey)).size;details.withPrice=rows.filter(p=>p.price>0).length;details.withPriceOnRequest=rows.filter(p=>!(p.price>0)).length;}
status.models=new Set(products.map(p=>p.modelKey)).size;
try{status.audit=JSON.parse(await fs.readFile(new URL('catalog-audit.json',dist),'utf8'));}catch{}
await fs.writeFile(new URL('catalog-status.json',dist),JSON.stringify(status,null,2));
let html=await fs.readFile(new URL('index.html',dist),'utf8'),css=await fs.readFile(new URL('style.css',dist),'utf8'),app=await fs.readFile(new URL('app.js',dist),'utf8');
let inline=app.slice(0,app.lastIndexOf("fetch('products.json')"))+'loadCatalog('+JSON.stringify(products).replaceAll('<','\\u003c')+');';
html=html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace('<script src="app.js"></script>',()=>'<script>'+inline+'</script>');
if(Buffer.byteLength(html)<24*1024*1024)await fs.writeFile(new URL('preview.html',dist),html);else await fs.copyFile(new URL('index.html',dist),new URL('preview.html',dist));console.log(JSON.stringify(status));
