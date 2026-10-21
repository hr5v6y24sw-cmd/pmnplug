"""Stage exact-identity public page observations; never mutate the live catalog.

Missing pages, access failures, redirects and absent fields are not stock evidence.
"""
import concurrent.futures, datetime, html, json, pathlib, re, urllib.request, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'source-snapshots/page-observations.jsonl'

def walk(v):
    if isinstance(v, list):
        for q in v: yield from walk(q)
    elif isinstance(v, dict):
        yield v
        if '@graph' in v: yield from walk(v['@graph'])

def image_urls(value):
    values = value if isinstance(value, list) else [value]
    return list(dict.fromkeys(q if isinstance(q, str) else q.get('url', q.get('contentUrl', '')) for q in values if q))

def offer_data(offer):
    if not isinstance(offer, dict): return {}
    offers = [offer] + (offer.get('priceSpecification') or [])
    result = {}
    for o in offers:
        if o.get('priceCurrency') == 'EUR':
            try:
                price = float(o.get('price', 0))
                if price > 0: result['eur'] = price
            except (ValueError, TypeError): pass
    stock = offer.get('availability', '').split('/')[-1]
    if stock in ['InStock', 'LimitedAvailability', 'OnlineOnly']: result['available'] = True
    elif stock in ['OutOfStock', 'SoldOut', 'Discontinued']: result['available'] = False
    return result

def check(p):
    result = {'id':p['id'], 'source':p['source'], 'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat()}
    try:
        with urllib.request.urlopen(p['source'], timeout=35) as r:
            content = r.read().decode('utf-8'); result['resolvedUrl'] = r.url
        if p.get('collection') == 'rhode':
            if 'data-cnstrc-item-id="'+p['sourceId']+'"' not in content:
                raise ValueError('Exact Sephora product group not found')
            variants = []
            for block in re.findall(r'<div[^>]*itemProp="offers"[^>]*>(.*?)</div>', content, re.S):
                attrs = dict(re.findall(r'<meta itemProp="([^"]+)" content="([^"]*)"', block))
                sku = re.search(r'-(\d+)\.html',attrs.get('url',''))
                if not sku: continue
                old = next((v for v in p.get('variants',[]) if v.get('sku') == sku[1]), None)
                data = offer_data({'price':attrs.get('price'), 'priceCurrency':attrs.get('priceCurrency'), 'availability':attrs.get('availability')})
                if old and 'eur' in data:
                    variants.append({'sku':sku[1], 'size':old['size'], **data})
            variants = list({v['sku']:v for v in variants}.values())
            if not variants: raise ValueError('No exact Sephora variant offers found')
            return {**result, 'verified':True, 'scope':'exact-variant-offers', 'fields':{'variantObservations':variants}}
        nodes = []
        for raw in re.findall(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', content, re.S | re.I):
            try: nodes.extend(walk(json.loads(raw)))
            except (ValueError, TypeError): continue
        sku = p['sourceId']; group = next((q for q in nodes if str(q.get('productGroupID', q.get('sku', q.get('mpn', '')))).upper() == sku.upper() and q.get('@type') in ['Product', 'ProductGroup']), None)
        if not group: raise ValueError('Exact product identity not exposed in structured data')
        result.update(verified=True, fields={}, scope='product-page')
        fields = result['fields']; images = image_urls(group.get('image', []))
        if images: fields['images'] = [html.unescape(u) for u in images if u.startswith('https://')]
        if group.get('color'): fields['sourceColor'] = group['color']
        variants = group.get('hasVariant')
        if variants:
            verified_variants = []
            for v in variants:
                data = offer_data(v.get('offers'))
                if not str(v.get('sku', '')).startswith(sku+'-') or not v.get('size') or 'eur' not in data: continue
                verified_variants.append({'sku':str(v['sku']), 'size':str(v['size']), **data})
            if verified_variants and len(verified_variants) == len(variants):
                fields['variants'] = verified_variants
                fields['eur'] = min(v['eur'] for v in verified_variants)
                if all('available' in v for v in verified_variants): fields['available'] = any(v['available'] for v in verified_variants)
        else: fields.update(offer_data(group.get('offers')))
        if not fields: raise ValueError('No supported exact-variant observations')
    except Exception as e:
        result.update(verified=False, error=str(e)); result.pop('fields',None)
    return result

if __name__ == '__main__':
    products = []
    for brand in (['rhode'] if '--rhode-only' in sys.argv else ['lv', 'farfetch', 'rimowa', 'vancleef', 'rhode']):
        products.extend(json.loads((ROOT / 'dist/catalog' / (brand+'.json')).read_text()))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    ok = 0
    if '--rhode-only' in sys.argv: OUT = ROOT / 'source-snapshots/rhode-observations.jsonl'
    with OUT.open('w') as out, concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        for i, result in enumerate(pool.map(check, products), 1):
            out.write(json.dumps(result, ensure_ascii=False)+'\n'); out.flush()
            ok += result.get('verified',False)
            if i % 100 == 0: print(json.dumps({'pages':i, 'total':len(products), 'verified':ok}),flush=True)
    if '--rhode-only' not in sys.argv:
        OUT.replace(ROOT / 'source-snapshots/page-observations-complete.jsonl')
    print(json.dumps({'done':True, 'pages':len(products), 'verified':ok}),flush=True)
