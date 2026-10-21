import json,pathlib,urllib.request,concurrent.futures
root=pathlib.Path(__file__).parent
rows=[
('BB2179-AW752-8L419','Soft medium','Мягкая форма. Нежно-розовый оттенок.','Soft',886,1950,'66785847-ee45-4662-bc43-e3e28c99a7d9'),
('BB2259-AI354-HPAA5','Small shopper','Цветочный принт с красными маками.','Shopper',646,995,'0e4853f2-c77e-4648-af7e-795b34f4f42e'),
('BB2274-AI236-HA3VO','Large shopper','Жёлтые розы и зелёные ручки.','Shopper',812,1250,'e7652d24-b86d-4270-9f7d-bfd9d74253b8'),
('BB2274-AI354-HA5KQ','Large shopping bag','Красные розы на светлом фоне.','Shopper',812,1250,'4d335723-ea4a-422f-a8ca-536acde11bd6'),
('BB2274-AP026-HG3OB','Large shopper','Ещё одна версия большого шопера.','Shopper',937,1250,'d91b2c45-abce-4111-b1d3-3d92f52403fb'),
('BB5970-AZ654-8Q725','Velvet Dolce Box','Бархатная сумка с вышивкой.','Dolce Box',1267,1950,'f566b7c0-8d8f-4765-9686-a1fb094ef44d'),
('BB6002-AW591-80403','Sicily Aria medium','Стёганая телячья кожа.','Sicily',1450,2250,'9b8b5ab7-489b-495f-a537-994a3381ecb0'),
('BB6002-AW591-80999','Sicily Aria medium','Стёганая телячья кожа.','Sicily',1450,2250,'f71c48a0-90df-446a-8f7a-0ed4ceb636dc'),
('BB6002-AW591-8H676','Sicily Aria medium','Стёганая телячья кожа.','Sicily',1450,2250,'0787a3d8-dbc7-4465-a35d-927d6d44c20f'),
('BB6002-AW591-8N131','Sicily Aria medium','Стёганая телячья кожа.','Sicily',1450,2250,'5c1b73ff-d88c-47e5-bedf-af7f8e5398fc'),
('BB6002-AY839-80995','Sicily large','Камуфляжный принт и классическая форма.','Sicily',1267,1950,'4e923f90-9950-47fb-8fbe-031e784a5d16'),
('BB6003-AA893-80999','Кожаная сумка','Однотонная модель из телячьей кожи.','Sicily',942,1450,'d78ec118-91be-4b82-9cb4-2fc74ae4a2f7')]
products=[]
def image(row):
 sku,name,desc,cat,eur,old,uuid=row
 url=f'https://dolcegabbana-cdn.thron.com/delivery/public/image/dolcegabbana/{uuid}/kvauvm/std/512x653/x?quality=100&scalemode=centered'
 target=root/'dist/assets'/f'{sku}.jpg'
 try:
  urllib.request.urlretrieve(url,target)
  return f'assets/{sku}.jpg'
 except Exception:
  return url
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
 images=list(ex.map(image,rows))
for row,img in zip(rows,images):
 sku,name,desc,cat,eur,old,uuid=row
 rub=round((eur*1.07+(100 if eur>1000 else 50))*108)
 products.append(dict(id=sku,name=name,description=desc,category=cat,eur=eur,old=old,price=rub,image=img,source=f'https://dgoutlet.skipq.io/outlet/larocadelvalles/product/dg-fi-{sku}'))
(root/'dist/products.json').write_text(json.dumps(products,ensure_ascii=False,indent=2))
p=root/'.openai/hosting.json'; data=json.loads(p.read_text());data['static']={'directory':'dist'};p.write_text(json.dumps(data,indent=2))
print(json.dumps({'products':len(products),'local_images':sum(not i.startswith('http') for i in images),'prices':{p['name']+' '+p['id']:p['price'] for p in products}},ensure_ascii=False))
