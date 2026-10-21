// Classify actual product types; collection names like “fragrance” also include clothes and charms.
export function classifyBeauty(p){
  const n=(p.nameEn||p.name||'').toLowerCase(), b=p.collection||'dg';
  p.sourceCategory??=p.category;
  let kind=null;
  if(b==='farfetch'&&/camiseta/.test(n))p.category='Одежда';
  if(b==='dg'&&/slingbacks|sneakers|sandals|pumps|loafers|ankle boots|ballet flats/.test(n))p.category='Обувь';
  if(b==='rhode')kind=/case|bag|brush|чехол|сумк|кисть/i.test(n)?'accessories':'cosmetics';
  else if(b==='lv'){
    if(['LP0556','LP0567'].includes(p.sourceId)){p.category='Дом';p.beautyKind=null;return p;}
    if(/perfume atlas/.test(n)){p.category='Дом';return p;}
    if(/estuche|cofre para perfumes|pincel|perfiladores.*neceser/.test(n))kind='accessories';
    else if(/^LP/.test(p.sourceId||'')||/^(?:extrait|hombre|mujer).*?(?:perfume|parfum|immensit|météore|attrape|ombre)|^perfume /.test(n))kind='perfume';
    else if(p.sourceCategory==='Красота')kind='cosmetics';
  } else if(b==='burberry'){
    if(/burberry kisses|beyond wear|beyond volume mascara|lip veil|eye quad|lipstick|lip colour|lip color|lip definer|eye definer|eye colour|eye color|body lotion|shower gel|loción|gel de ducha/.test(n))kind='cosmetics';
    else if(/parfum|toilette|perfume|bruma capilar/.test(n))kind='perfume';
  } else if(b==='balenciaga'){
    if(/parfum|^(?:caja descubrimiento|set descubrimiento)/.test(n))kind='perfume';
    else if(/espejo|peine|neceser|funda para pulverizador/.test(n))kind='accessories';
    else if(p.sourceCategory==='Красота')p.category=/camiseta/.test(n)?'Одежда':'Аксессуары';
  } else if(b==='dg'){
    if(/parfum|^fragrances$/.test(n))kind='perfume';
    else if(/make.?up bag/.test(n))kind='accessories';
    else if(p.sourceCategory==='Красота')kind='cosmetics';
  } else if(b==='loewe'&&p.sourceCategory==='Красота')kind='perfume';
  else if(/parfum|eau de toilette|perfume|fragancia/.test(n))kind='perfume';
  else if(p.sourceCategory==='Красота')kind='cosmetics';
  p.beautyKind=kind;
  if(kind)p.category=kind==='perfume'?'Парфюмерия':kind==='accessories'?'Аксессуары для красоты':'Красота';
  return p;
}
