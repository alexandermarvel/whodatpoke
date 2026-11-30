"""Build local, dated Pokémon market-history buckets from TCGCSV's public archives.

Usage follows https://tcgcsv.com/docs: identify our app, throttle requests,
cache immutable downloads once, and serve our own files to visitors.
"""
import sys, json, re, time, math, urllib.request, urllib.error, datetime as dt
from pathlib import Path
from collections import defaultdict
ROOT=Path(__file__).resolve().parent.parent
CACHE=ROOT/'.history-cache'
sys.path.insert(0,str(CACHE/'python'))

def get(url, dest):
    if dest.exists(): return dest.read_bytes()
    if '--cached-only' in sys.argv: raise FileNotFoundError('Archive not cached')
    pause=CACHE/'tcgcsv-cooldown.json'
    if pause.exists() and json.loads(pause.read_text())['until']>time.time(): raise FileNotFoundError('Provider cooldown active')
    time.sleep(2)
    req=urllib.request.Request(url,headers={'User-Agent':'WhoDatPoke-HistoryBuilder/1.0'})
    try:
        with urllib.request.urlopen(req,timeout=60) as response: data=response.read()
    except urllib.error.HTTPError as error:
        if error.code==429:
            seconds=max(600,int(error.headers.get('Retry-After','600')) if error.headers.get('Retry-After','600').isdigit() else 600)
            pause.write_text(json.dumps({'until':time.time()+seconds,'reason':'TCGCSV requested a pause (HTTP 429)'}))
            raise FileNotFoundError('Provider requested a cooldown')
        raise
    dest.write_bytes(data)
    return data

def pokemon_prices(key):
    cache=CACHE/('pokemon-prices-'+key+'.json')
    if cache.exists(): return json.loads(cache.read_text())
    archive=CACHE/('prices-'+key+'.ppmd.7z')
    get('https://tcgcsv.com/archive/tcgplayer/prices-'+key+'.ppmd.7z',archive)
    import py7zr
    from py7zr.io import BytesIOFactory
    factory=BytesIOFactory(limit=150_000_000)
    with py7zr.SevenZipFile(archive) as z:
        names=[n for n in z.getnames() if len(n.split('/'))==4 and n.split('/')[1]=='3' and n.endswith('/prices')]
        z.extract(targets=names,factory=factory)
    prices=[]
    for name in names:
        f=factory.get(name); f.seek(0)
        for p in json.loads(f.read()).get('results',[]):
            value=p.get('marketPrice')
            if not isinstance(value,(int,float)) or not math.isfinite(value) or value<=0:continue
            finish=re.sub('[^a-z0-9]','',p.get('subTypeName','').lower())
            if finish:prices.append([p['productId'],finish,round(value*100)])
    cache.write_text(json.dumps(prices,separators=(',',':')))
    return prices

def main():
    CACHE.mkdir(exist_ok=True)
    stamp_file=CACHE/'tcgcsv-last-updated.txt'
    if '--cached-only' not in sys.argv:
        daily_stamp=CACHE/('tcgcsv-last-updated-'+dt.date.today().isoformat()+'.txt')
        try:
            stamp=get('https://tcgcsv.com/last-updated.txt',daily_stamp).decode().strip()
            dt.date.fromisoformat(stamp[:10])
            stamp_file.write_text(stamp)
        except (FileNotFoundError,urllib.error.URLError) as error:
            if not stamp_file.exists():raise
            print(f'Using cached source timestamp: {error}',flush=True)
    stamp=stamp_file.read_text().strip()
    end=dt.date.fromisoformat(stamp[:10])
    if '--snapshot-only' in sys.argv:
        for offset in range(3):
            key=(end-dt.timedelta(days=offset)).isoformat()
            try:
                prices=pokemon_prices(key)
            except urllib.error.HTTPError as error:
                if error.code!=404: raise
                continue
            except FileNotFoundError:
                if '--cached-only' not in sys.argv: raise
                continue
            print(f'{key}: {len(prices)} Pokémon market quotes',flush=True)
            return
        raise RuntimeError('No daily archive available for the three newest dates')
    first=dt.date(2024,2,8)
    dates={first,end}
    for i in range(31): dates.add(end-dt.timedelta(days=i))
    for i in range(53): dates.add(end-dt.timedelta(days=i*7))
    date=dt.date(2024,3,1)
    while date<end-dt.timedelta(days=365):
        dates.add(date)
        date=dt.date(date.year+(date.month==12),date.month%12+1,1)
    dates=sorted(d for d in dates if first<=d<=end)
    rows=defaultdict(lambda:defaultdict(list))
    found=[]; missing=[]; pending=[]; start=time.time()
    for index,date in enumerate(dates,1):
        key=date.isoformat()
        try:
            prices=pokemon_prices(key)
            day=(date-dt.date(1970,1,1)).days
            for pid,finish,cents in prices: rows[str(pid)][finish].append([day,cents])
            found.append(key)
            print(f'{index}/{len(dates)} {key}: {len(prices)} Pokémon prices; {time.time()-start:.1f}s',flush=True)
        except urllib.error.HTTPError as error:
            if error.code!=404: raise
            missing.append(key);print(f'{key}: archive unavailable (404)',flush=True)
        except FileNotFoundError as error:
            pending.append(key);print(f'{key}: {error}',flush=True)
    out=ROOT/'data/price-history/tcgplayer';out.mkdir(parents=True,exist_ok=True)
    buckets=defaultdict(dict)
    for pid,series in rows.items():buckets[int(pid)//100][pid]=series
    for bucket,items in buckets.items():
        (out/f'{bucket}.js').write_text('window.CARD_HISTORY_BUCKETS=window.CARD_HISTORY_BUCKETS||{};window.CARD_HISTORY_BUCKETS['+str(bucket)+']='+json.dumps(items,separators=(',',':'))+';\n')
    metadata={'source':'TCGplayer via TCGCSV','sourceUrl':'https://tcgcsv.com/faq','kind':'market-snapshot','currency':'USD','edition':'en','first':found[0] if found else None,'last':found[-1] if found else None,'retrieved':dt.datetime.now(dt.timezone.utc).isoformat(),'dates':found,'missingArchives':missing,'pendingArchives':pending,'products':len(rows),'series':sum(len(v) for v in rows.values()),'points':sum(len(p) for s in rows.values() for p in s.values()),'buckets':sorted(buckets),'sampling':'Sampled dated snapshots: daily in the recent month, weekly in the previous year, monthly in older history where imported. Source and import gaps are retained; prices are not interpolated.'}
    (ROOT/'data/price-history/catalog.js').write_text('window.CARD_HISTORY_CATALOG='+json.dumps(metadata,separators=(',',':'))+';\n')
    (CACHE/'history-import-report.json').write_text(json.dumps(metadata,indent=2))
    print('COMPLETE '+json.dumps({k:metadata[k] for k in ['first','last','products','series','points']}),flush=True)

if __name__=='__main__': main()
