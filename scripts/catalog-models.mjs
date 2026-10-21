const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
export function perfumeFamily(p){
  let s=String(p.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const format=/recambio|refill|recarga/.test(s)?'refill':/espray de viaje|travel spray/.test(s)?'travel':/miniaturas|miniatura|set |cofre/.test(s)?'set':'bottle';
  s=s.replace(/\([^)]*\)/g,'').replace(/\b(?:perfume|parfum|louis vuitton|mujer|hombre|extrait)\b/g,'').replace(/\b\d+(?:[.,]\d+)?\s*ml\b/g,'');
  return clean(s)+'-'+format;
}
export function cosmeticFamilyName(p){
 if(p.collection==='burberry')return (p.nameEn||p.name).split(/\s+[–—]\s+/)[0].trim().replace(/(Beyond Wear Perfecting Matte Cushion)(?:\s+SPF15|\s+\d+.*)$/i,'$1');
 if(p.collection==='lv'&&p.beautyKind==='cosmetics'){
  const text=[p.nameOriginal,p.name,p.image].filter(Boolean).join(' '),refill=/recarga|recambio|refill/i.test(text);
  if(/^LV Baume/i.test(p.name))return 'LV Baume · '+(refill?'сменный блок бальзама':'бальзам для губ');
  if(/^LV Crayon/i.test(p.name))return 'LV Crayon · карандаш для губ';
  if(/^LV Ombres/i.test(p.name))return 'LV Ombres · '+(refill?'сменный блок теней':'палетка теней');
  if(/^LV Rouge/i.test(p.name))return 'LV Rouge · '+(refill?'сменный блок · ':'')+(/satin/i.test(text)?'сатиновая помада':'матовая помада');
 }
 return p.name;
}
function hasCosmeticFamily(p){return p.beautyKind==='cosmetics'&&['burberry','lv'].includes(p.collection)}
export function cosmeticFamilyKey(p){return p.collection+':cosmetics:'+cosmeticFamilyName(p).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-zа-я0-9]+/g,'')}
export function modelKey(p){
  const b=p.collection||'dg',id=p.sourceId||p.id;
  if(p.beautyKind==='perfume'&&/^fragrances$/i.test(p.name||''))return b+':'+id;
  if(p.beautyKind==='perfume')return clean(p.brand||'Dolce & Gabbana')+':perfume:'+perfumeFamily(p);
  if(hasCosmeticFamily(p))return cosmeticFamilyKey(p);
  if(b==='rhode')return 'rhode:'+clean(p.name.replace(/\s*·?\s*mini\b/gi,''));
  if(b==='lv'){const family=p.source?.match(/nvprod(\d+v?)/)?.[1];if(family)return 'lv:'+p.category+':'+family;}
  if(b==='dg')return 'dg:'+id.split('-').slice(0,2).join('-');
  if(b==='prada'||b==='miumiu'){const parts=id.split('_');if(parts.length>=3)return b+':'+[...parts.slice(0,2),...parts.slice(3)].join('_');}
  if(b==='longchamp'&&id.length>=11)return b+':'+id.slice(0,8);
  if(b==='loewe'&&id.includes('-'))return b+':'+id.split('-')[0];
  if(b==='balenciaga'&&id.length>=15)return b+':'+id.slice(0,11);
  if(b==='burberry'&&p.beautyKind==='cosmetics'){const family=(p.nameEn||p.name).split(/\s+[–—]\s+/)[0].trim().replace(/(Beyond Wear Perfecting Matte Cushion)(?:\s+SPF15|\s+\d+.*)$/i,'$1');return b+':cosmetics:'+clean(family);}
  if(b==='burberry')return b+':'+id.slice(0,6)+':'+clean(p.nameEn||p.name);
  if(b==='farfetch'&&p.brandSku)return 'farfetch:'+clean(p.brand)+':'+clean(p.brandSku)+':'+clean(p.color)+':'+clean(p.name);
  return b+':'+id;
}
