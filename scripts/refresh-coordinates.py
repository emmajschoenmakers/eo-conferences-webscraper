import json, time, urllib.request, urllib.parse
t = open('/tmp/conferences-check.yml').read()
entries, cur = [], {}
for line in t.splitlines():
    if line.startswith('- name:'):
        if cur: entries.append(cur)
        cur = {'name': line.split('- name:',1)[1].strip().strip("'\"")}
    elif line.strip().startswith('city:'):
        cur['city'] = line.split('city:',1)[1].strip().strip("'\"")
    elif line.strip().startswith('country:'):
        cur['country'] = line.split('country:',1)[1].strip().strip("'\"")
if cur: entries.append(cur)
pairs = sorted({(e.get('city',''), e.get('country','')) for e in entries if e.get('city')})
print(len(pairs), "unique city/country pairs", flush=True)
out = {}
for city, country in pairs:
    q = f"{city}, {country}"
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode({'q': q, 'format':'json','limit':1})
    req = urllib.request.Request(url, headers={'User-Agent':'eo-conferences-site/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.load(r)
        out[q] = {'lat': round(float(data[0]['lat']),4), 'lng': round(float(data[0]['lon']),4)} if data else None
    except Exception as ex:
        out[q] = None
        print("ERR", q, ex, flush=True)
    time.sleep(1.1)
json.dump(out, open('/tmp/city-coords.json','w'), indent=1)
print("DONE", sum(1 for v in out.values() if v), "of", len(out), flush=True)
