import * as fs from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const entities={amp:'&',quot:'"',apos:"'",lt:'<',gt:'>',nbsp:' ',bull:'',ntilde:'ñ',Ntilde:'Ñ',aacute:'á',eacute:'é',iacute:'í',oacute:'ó',uacute:'ú',Aacute:'Á',Eacute:'É',Iacute:'Í',Oacute:'Ó',Uacute:'Ú',uuml:'ü',Uuml:'Ü',egrave:'è',agrave:'à',ecirc:'ê',ccedil:'ç',rsquo:'’',lsquo:'‘',ndash:'–',mdash:'—',ldquo:'“',rdquo:'”'};
export const decode=s=>String(s||'').replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(m,k)=>k[0]==='#'?String.fromCodePoint(k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):Number(k.slice(1))):entities[k]??m);
const attr=(s,k)=>decode(s.match(new RegExp('(?:^|\\s)'+k+'="([^"]*)"'))?.[1]);
const rub=n=>Math.round((n*1.07+(n>1000?100:50))*108);
function cat(p){let s=(p.category+' '+p.macroCategory+' '+p.productCategory).toLowerCase();if(/gafas|sunglass/.test(s))return 'Очки';if(/fragrance|perfume/.test(s))return 'Красота';if(/shoes|zapato/.test(s))return 'Обувь';if(/ropa|rtw|ready.to.wear/.test(s))return 'Одежда';if(/leather.goods|bags|bolso/.test(s)&&!/slg|small/.test(s))return 'Сумки';if(/home|objet|hogar/.test(s))return 'Дом';return 'Аксессуары';}
export function parsePage(html){
 const rows=[];
 for(const m of html.matchAll(/<article\b[\s\S]*?<\/article>/g)){
  const h=m[0];if(!h.includes('data-page-type="Product List Page"'))continue;
  const encoded=attr(h,'data-gtmproduct');if(!encoded)continue;const p=JSON.parse(encoded);
  const currency=h.match(/itemprop="priceCurrency"\s+content="([^"]+)"/)?.[1];
  const priceTag=[...h.matchAll(/<[^>]*itemprop="price"[^>]*>/g)].map(m=>m[0])[0];
  const eur=Number(attr(priceTag||'','content')||p.discountPrice||p.price);const priced=eur>0&&currency==='EUR';
  const links=[...h.matchAll(/(?:href|data-href)="([^"]+)"/g)].map(m=>decode(m[1])).filter(u=>u.includes('/es-es/')&&/\.html(?:\?|$)/.test(u));
  const href=links.find(u=>u.includes('-'+p.id+'.html'))||links[0];if(!href)continue;
  const urls=[...h.matchAll(/<img\b[^>]*>/g)].map(m=>m[0]).filter(t=>/\bc-product__image\b/.test(attr(t,'class'))).map(t=>attr(t,'data-src')||attr(t,'src')).filter(u=>u.startsWith('https://balenciaga.dam.kering.com/'));
  const images=[...new Set(urls.map(u=>u.replace('/Small/','/Medium/')))];const hasImage=images.length>0;if(!hasImage)images.push('photo-request.svg');
  const name=decode(h.match(/<meta itemprop="name" content="([^"]+)"/)?.[1]||p.name);
  const description=decode(h.match(/<meta itemprop="description" content="([^"]+)"/)?.[1]||'');
  const category=cat(p),department=/mujer|women/i.test(p.topCategory)?'Female':/hombre|men/i.test(p.topCategory)?'Male':'Unisex';
  rows.push({id:'BAL-'+p.id,sourceId:p.id,brand:'Balenciaga',collection:'balenciaga',name,department:category==='Дом'?'DG Home':department,departments:[category==='Дом'?'DG Home':department],category,color:p.color,eur:priced?eur:null,old:priced?(Number(p.price)||eur):null,price:priced?rub(eur):null,maxPrice:priced?rub(eur):null,priceMode:priced?'calculated':'request',imageStatus:hasImage?'source':'missing',available:p.stock==='instock'?true:null,sizes:[],variants:[],images,image:images[0],source:new URL(href,'https://www.balenciaga.com').href,descriptionLanguage:'es',descriptionLines:description.split(/<br\s*\/?\s*>/i).map(s=>s.replace(/<[^>]*>/g,'').trim()).filter(Boolean),detailStatus:'listing-only',checkedAt:new Date().toISOString()});
 }
 const next=decode(html.match(/data-url="([^"]*Search-UpdateGrid[^"]+)"/)?.[1]||'');
 return {rows,next,total:Number(html.match(/data-total-count="([^"]+)"/)?.[1]||0)};
}
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('HTTP '+r.status+' '+url);return await r.text();}
export async function run(){
 await fs.mkdir(new URL('source-snapshots/balenciaga/',root),{recursive:true});
 const all=JSON.parse(await fs.readFile(new URL('source-snapshots/balenciaga-categories.json',root),'utf8'));
 const categories=all.filter(u=>/\/es-es\/(mujer|hombre)\/(?:ropa[^/]*|zapatos[^/]*|bolsos[^/]*|pequena[^/]*|accesorios[^/]*)\/(ver-todo|view-all-men-accessories)$/.test(u)||/\/fragrance\/fragrances-view-all$|\/regalos\/gifts-for-home$/.test(u));
 const report={categories:categories.length,completed:0,pages:0,failed:[],reportedTotals:[],products:0};const products=new Map();
 for(let start=0;start<categories.length;start+=3){await Promise.all(categories.slice(start,start+3).map(async(category,i)=>{
  const key='v2-category-'+(start+i);const cache=new URL('source-snapshots/balenciaga/'+key+'.json',root);
  try{let result;try{let cached=JSON.parse(await fs.readFile(cache,'utf8'));if(cached.complete)result=cached;}catch{}
   if(!result){const rows=new Map(),seen=new Set();let url=category,pages=0,total=0;
    while(url){if(seen.has(url))throw Error('Repeated pagination URL');seen.add(url);const page=parsePage(await get(url));for(const p of page.rows)rows.set(p.id,p);pages++;total=Math.max(total,page.total);if(!page.rows.length&&page.next)throw Error('Empty product page');url=page.next;console.log(JSON.stringify({category:key,pages,products:rows.size,total}));}
    result={complete:true,category,pages,total,rows:[...rows.values()]};await fs.writeFile(cache,JSON.stringify(result));
   }
   report.completed++;report.pages+=result.pages;report.reportedTotals.push({category:result.category,total:result.total,imported:result.rows.length});for(const p of result.rows){const old=products.get(p.id);if(old)p.departments=[...new Set([...old.departments,...p.departments])];products.set(p.id,p);}
  }catch(e){report.failed.push({category,error:e.message});}
 }));await fs.writeFile(new URL('source-snapshots/balenciaga-products.json',root),JSON.stringify([...products.values()]));report.products=products.size;await fs.writeFile(new URL('source-snapshots/balenciaga-status.json',root),JSON.stringify(report,null,2));}
 return report;
}
