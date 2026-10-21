import json,re,urllib.request,concurrent.futures
from pathlib import Path
root=Path(__file__).resolve().parents[1]; path=root/'dist/catalog/farfetch.json'; existing={p['id']:p for p in json.load(open(path))}
def fetch(job):
 b,page=job;url=f'https://www.farfetch.com/es/shopping/women/{b}/bags-purses-1/items.aspx?page={page}'
 try:
  h=urllib.request.urlopen(url,timeout=25).read().decode(); blocks=re.findall(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>',h,re.S); rows=[]
  for block in blocks:
   d=json.loads(block)
   for q in d.get('itemListElement',[]):
    o=q.get('offers',{});u=o.get('url','');m=re.search(r'item-(\d+)',u);eur=o.get('price');images=q.get('image',[])
    if not m or not isinstance(eur,(int,float)) or o.get('priceCurrency')!='EUR' or not images:continue
    id='FF-'+m[1];price=round((eur*1.07+(50 if eur<=1000 else 100))*108)
    rows.append(dict(id=id,sourceId=m[1],brand=q['brand']['name'],collection='farfetch',name=q['name'],department='Female',departments=['Female'],category='Сумки',eur=eur,old=eur,price=price,maxPrice=price,priceMode='calculated',sizes=[],variants=[],color='',source='https://www.farfetch.com'+u if u.startswith('/') else u,image=images[0],images=images,detailStatus='listing-only',checkedAt='2026-10-17',modelKey='farfetch:'+m[1],descriptionLines=[],retailer='Farfetch',sourceType='marketplace'))
  return url,rows,None
 except Exception as e:return url,[],str(e)
jobs=[(b,p) for b in ['prada','miu-miu','loewe','balenciaga'] for p in range(1,4)];status=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
 for url,rows,error in ex.map(fetch,jobs):
  for p in rows:
   if p['id'] in existing:
    old=existing[p['id']];old.update({k:p[k] for k in ['eur','price','maxPrice','checkedAt','images','image']})
   else:existing[p['id']]=p
  status.append(dict(url=url,count=len(rows),error=error));print(len(rows),error,flush=True)
path.write_text(json.dumps(list(existing.values()),ensure_ascii=False));(root/'dist/farfetch-import-status.json').write_text(json.dumps(status,indent=2));print('TOTAL',len(existing))
