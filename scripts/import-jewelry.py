"""Read Cartier's public storefront search index using public HTML configuration.
No private credentials; EUR prices only from ES index. Existing IDs preserved.
"""
import json,re,urllib.request,urllib.parse,datetime,time,concurrent.futures,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
BASE='https://www.cartier.com'
html=urllib.request.urlopen(BASE+'/en-es/jewellery/bracelets/',timeout=40).read().decode()
def attr(key):return re.search('data-algolia-'+key+'="([^"]+)',html)[1]
app,key,index=attr('appId'),attr('algoliaKey'),attr('productIndexName')
def query(params):
 params['attributesToRetrieve']=['globalReference','imageUrls','pdpLink','priceValue','priceCurrency','priceCountry','productName','englishProductName','shortDescription','mainMaterial','stock','sellableWeb','productFamily','vlgProductType'];params['attributesToHighlight']=[]
 data=json.dumps(params).encode();url='https://'+app.lower()+'-dsn.algolia.net/1/indexes/'+index+'/query'
 for attempt in range(3):
  try:return json.load(urllib.request.urlopen(urllib.request.Request(url,data=data,headers={'X-Algolia-Application-Id':app,'X-Algolia-API-Key':key,'Content-Type':'application/json'}),timeout=40))
  except Exception:
   if attempt==2:raise
   time.sleep(1)
p=ROOT/'dist/catalog/cartier.json';out={x['sourceId']:x for x in json.load(open(p))};stats={}
# Facets are public storefront filters; partition avoids the index pagination cap.
f=query({'query':'','hitsPerPage':0,'facets':['productFamily']})
print('Families',f.get('facets'),flush=True)
fac=query({'query':'','hitsPerPage':0,'facets':['vlgProductType'],'filters':'productFamily:Jewelry'})
print('Jewelry categories',fac.get('facets'),flush=True)
categories=fac.get('facets',{}).get('vlgProductType',{})
jobs=[(cat,'productFamily:Jewelry AND vlgProductType:'+json.dumps(cat)) for cat in categories]
jobs += [(family,'productFamily:'+json.dumps(family)) for family in f['facets']['productFamily'] if family!='Jewelry']
missing='productFamily:Jewelry'+''.join(' AND NOT vlgProductType:'+json.dumps(cat) for cat in categories)
jobs.append(('Other jewelry',missing))
def fetch_job(job):
 cat,filters=job
 first=query({'query':'','hitsPerPage':100,'page':0,'filters':filters});hits=first['hits']
 for page in range(1,first['nbPages']): hits+=query({'query':'','hitsPerPage':100,'page':page,'filters':filters})['hits']
 return cat,first['nbHits'],hits
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 results=list(pool.map(fetch_job,jobs))
for cat,total,hits in results:
 stats[cat]={'reported':total,'retrieved':len(hits)}
 for h in hits:
  sku=h.get('globalReference');images=list(dict.fromkeys(x.get('externalLink') or urllib.parse.urljoin(BASE,x.get('link','')) for x in h.get('imageUrls',[]) if x.get('externalLink') or x.get('link')))
  source=urllib.parse.urljoin(BASE,h.get('pdpLink') or '')
  if not sku or not images or source==BASE:continue
  eur=h.get('priceValue') if h.get('priceCurrency')=='EUR' and h.get('priceCountry')=='ES' else None
  if not isinstance(eur,(float,int)) or eur<=0:eur=None
  family=h.get('productFamily'); kind=h.get('vlgProductType',''); category='Украшения'
  if family=='Watchmaking':category='Часы'
  elif family=='Fragrances':category='Парфюмерия'
  elif family=='Eyewear':category='Очки'
  elif family=='Objects':category='Дом'
  elif family=='Leather Goods':category='Сумки' if any(w in (h.get('productName') or '').lower() for w in [' bag','bag,','backpack','tote','clutch','briefcase','messenger']) else 'Аксессуары'
  price=round((eur*1.07+(50 if eur<=1000 else 100))*108) if eur else None
  out[sku]={'id':'CARTIER-'+sku,'sourceId':sku,'brand':'Cartier','collection':'cartier','name':h.get('productName') or h.get('englishProductName'),'department':'Unisex','departments':['Unisex'],'category':category,'color':h.get('shortDescription') or h.get('mainMaterial',''),'eur':eur,'old':eur,'price':price,'maxPrice':price,'priceMode':'calculated' if eur else 'request','sizes':[],'variants':[],'image':images[0],'images':images,'imageStatus':'source','source':source,'descriptionLines':[],'detailStatus':'listing-only','checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourceCategory':cat,'beautyKind':'fragrance' if category=='Парфюмерия' else None,'modelKey':'cartier:'+sku,'availability':'available-online' if h.get('stock') is True and h.get('sellableWeb') is True else 'confirm-before-payment','inStock':h.get('stock') if isinstance(h.get('stock'),bool) else None,'priceVerification':'Official English Spain public storefront index'}
 print(cat,stats[cat],flush=True)
json.dump(list(out.values()),open(p,'w'),ensure_ascii=False,separators=(',',':'))
print('TOTAL SAVED',len(out));print(json.dumps(stats))
