import {readCatalog,writeCatalog} from './catalog-data.mjs';
import * as fs from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const decode=s=>String(s||'').replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&apos;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');
const tag=(s,t)=>decode(s.match(new RegExp('<'+t+'>([\\s\\S]*?)</'+t+'>'))?.[1]||'');
function category(text){
 const s=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/gafas|sunglass/.test(s))return 'Очки';
 if(/perfume|fragancia|fragrance|meteore|ombre nomade|imagination|l'immensite|attrape|fleur du|lv rouge|lv ombres|labios|maquillaje/.test(s))return 'Красота';
 if(/zapato|zapatilla|bota|botin|sandalia|mule|mocasin|bailarina|sneaker|escarpin|espadrille|nautico|derby|slipper/.test(s))return 'Обувь';
 if(/cuaderno|libreria|libro|fashion eye|city guide|mueble|iluminacion|lampara|jarron|vajilla|copa |vaso |plato |mantel|alfombra|cojin|objeto.*decorativ|silla |sofa |sillon|peluche|manta |baules.*decoracion/.test(s))return 'Дом';
 if(/bolso|bolsa|mochila|maleta|baul|pochette|neceser|bandolera|bumbag|keepall|bolsos nano|carteras con cadena/.test(s))return 'Сумки';
 if(/pret-a-porter|abrig|chaqueta|cazadora|camisa|camiseta|pantalon|vaquer|jersey|cardigan|vestido|falda|chaleco|bikini|bano|sudadera|polo |tops |articulos de punto|legging|parka|anorak|short|calcetin|bomber|blusa|gabardina|traje |body |corset|mono /.test(s))return 'Одежда';
 return 'Аксессуары';
}
const categorySuffix=/\s+(?:Todos los accesorios|Todas las carteras y pequeña marroquinería|Toda la pequeña marroquinería|Toda la bisutería|Todos los relojes|Todas las joyas|Todos los zapatos|Todos los bolsos|Novedades Bolsos|Bolsos Nano y carteras con cadena|Bolsos cruzados|Bolsos de hombro|Bolsos tote|Artículos de punto|Abrigos y chaquetas|Todo Prêt-à-Porter|Camisetas y polos|Llaveros y charms|Collares y colgantes|Collares|Pulseras|Pendientes|Anillos|Broches|Cinturones|Corbatas|Tops|Pantalones|Faldas|Vestidos|Trajes De Baños|Bolsas de viaje|Gafas de sol|Fashion Eye|Regalos para bebés|Labios|Ojos|Perfumes|Calzado|Bolsos)$/i;
export async function importLv(){
 const px=await fs.readFile(new URL('source-snapshots/lv-product-sitemap.xml',root),'utf8');
 const ix=await fs.readFile(new URL('source-snapshots/lv-image-sitemap.xml',root),'utf8');
 const urls=[...px.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>decode(m[1]));
 const images=new Map([...ix.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>[tag(m[1],'loc'),{image:tag(m[1],'image:loc'),title:tag(m[1],'image:title')}]));
 const existing=await readCatalog(new URL('dist/',root));
 const verified=new Map(existing.filter(p=>p.collection==='lv'&&p.price>0).map(p=>[p.sourceId,p]));
 const excluded=[];const products=[];
 for(const url of urls){
  const sku=url.split('/').at(-1);if(!/^[A-Z0-9]{5,8}$/.test(sku)){excluded.push(url);continue;}
  const item=images.get(url)||{};const raw=decode(item.title).replace(/\$\{[^}]+\}/g,'').replace(/\s*Louis Vuitton\s*®.*$/,'').trim();
  const match=raw.match(/\s(Women|Men|Unisex|Boys|Girls|Baby|Kids)\s?/);const gender=match?.[1];
  let name=(match?raw.slice(0,match.index):raw).replace(categorySuffix,'').trim();
  if(!name)name=decodeURIComponent(url.split('/').at(-2)).replace(/-nvprod.*$/,'').replaceAll('-',' ');
  const cat=category(raw+' '+url),department=cat==='Дом'?'DG Home':gender==='Women'?'Female':gender==='Men'?'Male':/Boys|Girls|Baby|Kids/.test(gender||'')?'Children':'Unisex';
  const image=item.image?new URL(item.image).href+'?wid=640&hei=640':'photo-request.svg';
  const priceRow=verified.get(sku);
  products.push({id:'LV-'+sku,sourceId:sku,brand:'Louis Vuitton',collection:'lv',name,department,departments:[department],category:cat,color:match?raw.slice(match.index+match[0].length).trim():null,eur:null,old:null,price:null,maxPrice:null,priceMode:'request',sizes:[],variants:[],image,images:[image],imageStatus:item.image?'source':'missing',source:url,descriptionLines:[],detailStatus:'index-only',checkedAt:new Date().toISOString(),...priceRow,priceMode:priceRow?'calculated':'request'});
  verified.delete(sku);
 }
 products.push(...verified.values());
 products.sort((a,b)=>Number(b.price>0)-Number(a.price>0)||['Сумки','Одежда','Обувь','Аксессуары','Очки','Красота','Дом'].indexOf(a.category)-['Сумки','Одежда','Обувь','Аксессуары','Очки','Красота','Дом'].indexOf(b.category)||a.name.localeCompare(b.name,'es'));
 const report={sitemapPages:urls.length,sitemapProductSkus:urls.length-excluded.length,excludedEditorialLooks:excluded.length,products:products.length,withSourceImage:products.filter(p=>p.imageStatus!=='missing').length,withPrice:products.filter(p=>p.price>0).length,withPriceOnRequest:products.filter(p=>!(p.price>0)).length,indexCoverageComplete:true,detailsComplete:false,availabilityVerified:false};
 await fs.writeFile(new URL('source-snapshots/lv-import-status.json',root),JSON.stringify(report,null,2));
 return {products,report};
}
