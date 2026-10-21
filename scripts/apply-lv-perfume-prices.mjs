import {readCatalog,writeCatalog} from './catalog-data.mjs';
import * as fs from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const products=await readCatalog(new URL('dist/',root));
const rows=JSON.parse(await fs.readFile(new URL('source-snapshots/lv-perfume-prices.json',root),'utf8'));
const formats={'4 × 7.5 ml + travel atomizer':'4 × 7,5 мл + дорожный атомайзер','4 × 7.5 ml refills':'сменные флаконы 4 × 7,5 мл','100 ml':'100 мл','200 ml':'200 мл'};
let added=0;
for(const row of rows){const p=products.find(p=>p.id==='LV-'+row.id);if(!p||!(row.eur>0))throw Error('Invalid LV price '+row.id);if(!p.price)added++;p.name=row.name;p.eur=row.eur;p.old=row.eur;p.price=p.maxPrice=Math.round((row.eur*1.07+(row.eur<=1000?50:100))*108);p.priceMode='calculated';p.priceEstimated=!!row.volumeNeedsVerification;p.priceIsFrom=!!row.isFromPrice;p.priceSource='official-indexed-page';p.priceCheckedAt=row.checkedAt;p.source=row.source;p.verifiedVolume=row.volume?formats[row.volume]||row.volume:null;if(p.verifiedVolume){p.sizes=[p.verifiedVolume];p.optionLabel='объём / формат';}p.detailStatus='listing-only';}
await writeCatalog(products,new URL('dist/',root));
let status=JSON.parse(await fs.readFile(new URL('source-snapshots/lv-import-status.json',root),'utf8'));status.withPrice=products.filter(p=>p.collection==='lv'&&p.price>0).length;status.withPriceOnRequest=status.products-status.withPrice;status.perfumePriceRows=rows.length;status.perfumePricesFromIndexedOfficialPages=true;status.perfumeVolumesNeedingConfirmation=rows.filter(p=>p.volumeNeedsVerification).length;await fs.writeFile(new URL('source-snapshots/lv-import-status.json',root),JSON.stringify(status,null,2));console.log({added,withPrice:status.withPrice,perfumeRows:rows.length});
