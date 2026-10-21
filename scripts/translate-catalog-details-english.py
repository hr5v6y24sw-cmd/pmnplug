import json,pathlib,re
root=pathlib.Path(__file__).resolve().parents[1]/'dist/catalog'
raw='''Fabricado en Italia|Made in Italy
Fabricada en Italia|Made in Italy
Fabricadas en Italia|Made in Italy
Hecho en Italia|Made in Italy
Fabricada en Portugal|Made in Portugal
Fabricadas en China|Made in China
Incluye una bolsa protectora|Includes a protective dust bag
Incluye una funda protectora|Includes a protective cover
Bordes tintados a mano|Hand-painted edges
1 bolsillo interior con cremallera|1 interior zip pocket
1 compartimento principal|1 main compartment
Terminaciones en punto acanalado|Rib-knit trims
Forro de lona de algodón|Cotton canvas lining
Detalles en metal cepillado|Brushed metal details
Cierre abotonado|Button fastening
Cuello en punto acanalado|Rib-knit collar
Botones: cuerno de búfalo|Buttons: buffalo horn
Botones: madreperla|Buttons: mother-of-pearl
Cierre de cremallera|Zip fastening
Piel de cordero Arena|Arena lambskin
Cierre de cremallera de doble cursor|Two-way zip fastening
Elemento de latón|Brass hardware
Rectangular|Rectangular
Elemento plateado envejecido|Antiqued silver-tone hardware
Bolsillo delantero con cremallera con tirador de piel anudado|Front zip pocket with knotted leather pull
Tira de botones|Button placket
Trabillas en los hombros|Shoulder epaulettes
Cierre de botonadura doble|Double-breasted button fastening
Cuello redondo|Crew neck
Cierre giratorio|Turn-lock fastening
Flecos en ambos extremos|Fringes at both ends
Emblema Equestrian Knight Design bordado en el pecho|Equestrian Knight Design embroidered at the chest
Este artículo no contiene níquel ni plomo, y es hipoalergénico|This item is nickel- and lead-free and hypoallergenic
Hombros caídos|Dropped shoulders
Elemento dorado envejecido|Antiqued gold-tone hardware
Bajo redondeado|Rounded hem
Forro en piel de napa de cordero|Nappa lambskin lining
Inspirado en un diseño de ropa deportiva para un estilo de uso diario|Inspired by sportswear design for everyday wear
Cuello en punta|Point collar
Manga corta|Short sleeves
Zapatillas|Sneakers
4 pies de latón|4 brass feet
Piel de becerro lisa|Smooth calfskin
Cintura elástica|Elasticated waist
Cierre de cremallera con tirador de piel anudado|Zip fastening with knotted leather pull
Cintura media|Mid-rise
Solapa posterior|Back flap
Cierre de correa en el cuello|Strap fastening at the neck
Protección 100 % UVA/UVB|100% UVA/UVB protection
2 bolsillos oblicuos|2 slanted pockets
Forro y bajocuello a cuadros Burberry Check|Burberry Check lining and undercollar'''
mp=dict(x.split('|') for x in raw.splitlines())
mat={'algodón':'cotton','cachemir':'cashmere','lana':'wool','seda':'silk','poliamida':'polyamide','poliéster':'polyester','elastano':'elastane','viscosa':'viscose','piel de vacuno':'cow leather','poliuretano':'polyurethane','lino':'linen','piel de cordero':'lambskin','piel de ternera':'calfskin'}
labels={'Forro':'Lining','Exterior':'Outer','Detalles':'Details','Forro de los bolsillos':'Pocket lining','Forro de las mangas':'Sleeve lining'}
total=complete=rows=0
for f in root.glob('*.json'):
 if f.stem not in ['balenciaga','burberry']: continue
 data=json.loads(f.read_text())
 for p in data:
  ls=p.get('descriptionLines',[]);en=[]
  for line in ls:
   if line in mp: en.append(mp[line]);continue
   q=line
   for a,b in labels.items():q=q.replace(a+':',b+':')
   for a,b in sorted(mat.items(),key=lambda x:-len(x[0])):q=q.replace(a,b)
   # Only simple, fully understood composition lines.
   rem=re.sub(r'\b(?:'+ '|'.join(re.escape(v) for v in list(mat.values())+list(labels.values()))+r')\b','',q)
   if re.fullmatch(r'[\d\s%:.,;/()\-]+',rem) and '%' in q:en.append(q)
  if en:
   p['descriptionLinesEn']=en;p['descriptionTranslationStatus']='complete' if len(en)==len(ls) else 'partial';total+=len(en);rows+=1
   if len(en)==len(ls):complete+=1
 f.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
print({'translatedLines':total,'productsWithEnglishDetailLines':rows,'productsFullyTranslated':complete})
