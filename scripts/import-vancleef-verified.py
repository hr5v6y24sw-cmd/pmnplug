"""Add a verified official VCA product; no invented price/availability.
Product checked using official Spain EN page 2026-10-17.
Image URL verified by browser in parent task. The direct site currently returns 403;
this is a partial catalogue, not a complete storefront import.
"""
import json,pathlib,datetime
path=pathlib.Path(__file__).resolve().parents[1]/'dist/catalog/vancleef.json'
data=json.loads(path.read_text())
sku='VCARF48700'
image='https://www.vancleefarpels.com/content/dam/rcq/vca/zi/hm/0-/if/Rw/2o/u9/zx/4J/SI/Tg/zihm0-ifRw2ou9zx4JSITg.png'
p={'id':'VCA-'+sku,'sourceId':sku,'brand':'Van Cleef & Arpels','collection':'vancleef','name':'Vintage Alhambra pendant','nameOriginal':'Vintage Alhambra pendant','department':'Unisex','departments':['Unisex'],'category':'Украшения','color':'18K white gold, mother-of-pearl','eur':None,'old':None,'price':None,'maxPrice':None,'priceMode':'request','sizes':[],'variants':[],'image':image,'images':[image],'imageStatus':'source','source':'https://www.vancleefarpels.com/es/en/collections/jewelry/alhambra/vcarf48700---vintage-alhambra-pendant.html','descriptionLines':['Rhodium-plated 18K white gold, white mother-of-pearl.'],'descriptionLanguage':'en','detailStatus':'product-page','checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourceCategory':'Украшения','beautyKind':None,'modelKey':'vancleef:'+sku,'availability':'request','availabilityNote':'Наличие и стоимость уточняются перед выкупом.','priceVerification':'Official Spain product page verified; numeric EUR price not exposed.'}
if not any(x['id']==p['id'] for x in data):data.append(p)
assert len({x['id'] for x in data})==len(data)
path.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
print('VCA products:',len(data))
