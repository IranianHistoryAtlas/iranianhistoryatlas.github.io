import json,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def load(k):return json.loads((ROOT/'data'/f'{k}.json').read_text())
class HistoricalData(unittest.TestCase):
 def test_catalogue(self):
    people,events,places,edges=map(load,['people','events','places','relationships'])
    persons={p['id'] for p in people}; sites={r['id'] for r in places}; sources=load('sources')
    records=people+places+events+edges
    self.assertEqual(len(records),len({r['id'] for r in records}))
    for r in records:
        self.assertTrue(r['sources'] and all(s in sources for s in r['sources']))
        if 'name' in r:self.assertTrue(len(r['name'])==2 and all(r['name']) and all(r['bio']))
    for p in people:
        for a,b in p['reigns']+([p['life']] if p['life'] else []):
            self.assertTrue(a<=b and a*b!=0)
            if p['life']:self.assertTrue(p['life'][0]<=a<=b<=p['life'][1])
    for n in range(-550,-329):self.assertTrue(any(a<=n<=b for p in people for a,b in p['reigns']))
    for e in events:
        self.assertTrue(set(e['people'])<=persons)
        self.assertTrue(e['place'] is None or e['place'] in sites)
        if e['place']:self.assertLessEqual(next(p['start'] for p in places if p['id']==e['place']),e['year'])
    for e in edges:self.assertTrue(e['a'] in persons and e['b'] in persons and e['a']!=e['b'] and e['kind'] in ['parent','marriage','succession'])
    for p in places:
        x,y=p['coord'];self.assertTrue(-180<=x<=180 and -90<=y<=90)
 def test_map_geometry(self):
    def coords(v):
        if isinstance(v[0],(int,float)):yield v
        else:
            for a in v:yield from coords(a)
    for f in (ROOT/'geo').glob('*.json'):
        features=json.loads(f.read_text())['features'];self.assertTrue(features)
        for e in features:
            for x,y,*_ in coords(e['geometry']['coordinates']):self.assertTrue(-180.01<=x<=180.01 and -90.01<=y<=90.01)
 def test_expanded_catalogue(self):
    periods=load('periods'); people=load('people'); events=load('events'); sites=load('places')
    ids={r['id'] for r in periods+people+events+sites}
    self.assertEqual(len(ids),len(periods+people+events+sites))
    for n in range(periods[0]['start'],periods[-1]['end']+1):
        if n:self.assertTrue(any(p['start']<=n<=p['end'] for p in periods),n)
    for p in periods:
        self.assertTrue(p['start']<=p['end'] and set(p['sources'])<=set(load('sources')))
    for p in people:
        if 'period' in p:self.assertIn(p['period'],ids)
    for p in sites:
        for a,b,k in p['control']:
            self.assertTrue(a<=b and k in load('polities'))
    for s in load('snapshots'):
        fc=json.loads((ROOT/'geo'/(s['geometry']+'.json')).read_text())
        self.assertIn(s['primary'],{f['properties']['NAME'] for f in fc['features']})
        self.assertIn('period-'+s['period'],ids)
    for art in load('artifacts'):
        self.assertTrue(set(art['records'])<=ids and (ROOT/'images'/(art['id']+'.jpg')).is_file())

 def test_thematic_records(self):
    themes,people,places,events,periods=map(load,['themes','people','places','events','periods'])
    records=themes+people+places+events+periods
    ids={r['id'] for r in records}
    self.assertEqual(len(ids),len(records))
    sources=load('sources')
    for t in themes:
        self.assertIn(t['type'],['route','admin','regional','campaign','migration','evidence'])
        self.assertIn(t['precision'],['schematic','regional'])
        self.assertTrue(t['start']<=t['end'] and t['start']*t['end']!=0)
        self.assertTrue(t['sources'] and set(t['sources'])<=set(sources))
        self.assertTrue(set(t.get('links',[]))<=ids)
        self.assertTrue(len(t['name'])==2 and all(t['name']) and all(t['bio']))
        if 'period' in t:self.assertIn(t['period'],ids)
        if t['type'] in ['route','campaign','migration']:self.assertGreaterEqual(len(t['line']),2)
        for x,y in [t['coord']]+t.get('line',[]):self.assertTrue(13<=x<=86 and 12<=y<=55)
    for p in people:self.assertTrue(set(p.get('places',[]))<={s['id'] for s in places})

 def test_wide_reconstruction_coverage(self):
    wide={}
    for f in (ROOT/'data').glob('widegeo_*.json'):
        chunk=json.loads(f.read_text())
        self.assertFalse(set(wide)&set(chunk))
        wide.update(chunk)
    snapshots=load('snapshots')
    self.assertEqual(set(wide),{s['geometry'] for s in snapshots})
    def points(v):
        if isinstance(v[0],(int,float)):yield v
        else:
            for a in v:yield from points(a)
    for s in snapshots:
        g=wide[s['geometry']]
        self.assertIn(s['primary'],{f['properties']['NAME'] for f in g['features']})
        self.assertEqual(g['source']['frame'],[-25,-5,115,75])
        self.assertTrue(len(g['source']['blob'])==40)
        for f in g['features']:
            for x,y in points(f['geometry']['coordinates']):
                self.assertTrue(-25.01<=x<=115.01 and -5.01<=y<=75.01)

 def test_map_chronological_constraints(self):
    periods={p['id']:p for p in load('periods')}
    sources=load('sources')
    for s in load('snapshots'):
        p=periods['period-'+s['period']]
        a,b=s['valid']
        self.assertTrue(p['start']<=a<=s['year']<=b<=p['end'],s['id'])
    for t in load('maptransitions'):
        p=periods[t['period']]
        self.assertTrue(p['start']<=t['year']<=p['end'])
        self.assertTrue(t['sources'] and set(t['sources'])<=set(sources))
        self.assertTrue(len(t['note'])==2 and all(t['note']))

 def test_neighbor_catalogue(self):
    neighbors=load('neighbors'); rels=load('neighborrelations'); periods={p['id']:p for p in load('periods')}; sources=load('sources')
    by_id={p['id']:p for p in neighbors}
    other=load('people')+load('places')+load('events')+load('periods')+load('themes')
    ids=[p['id'] for p in neighbors+rels+other]
    self.assertEqual(len(ids),len(set(ids)))
    maps={}
    for f in (ROOT/'data').glob('widegeo_*.json'):maps.update(json.loads(f.read_text()))
    names={f['properties']['NAME'] for m in maps.values() for f in m['features']}
    aliases=[name for p in neighbors for name in p['mapNames']]
    self.assertEqual(len(aliases),len(set(aliases)))
    self.assertTrue(set(aliases)<=names)
    for p in neighbors:
        self.assertTrue(p['start']<=p['end'] and p['start']*p['end']!=0)
        self.assertTrue(p['sources'] and set(p['sources'])<=set(sources))
        for key in ['name','bio','uncertainty']:self.assertTrue(len(p[key])==2 and all(p[key]))
    for r in rels:
        p=periods[r['iranianPolityId']]; q=by_id[r['neighboringPolityId']]
        self.assertTrue(max(p['start'],q['start'])<=r['validFrom']<=r['validUntil']<=min(p['end'],q['end']),r['id'])
        self.assertIn(r['relationshipType'],['frontier-zone','disputed-frontier','territorial-border'])
        self.assertTrue(r['sources'] and set(r['sources'])<=set(sources))
        self.assertTrue(len(r['notes'])==2 and all(r['notes']))

 def test_snapshot_review_metadata(self):
    sources=load('sources')
    for s in load('snapshots'):
        if s.get('excluded') or 'reviewNote' in s:
            self.assertTrue(s.get('reviewSources') and set(s['reviewSources'])<=set(sources))
            self.assertTrue(len(s['reviewNote'])==2 and all(s['reviewNote']))
    self.assertEqual({s['year'] for s in load('snapshots') if s.get('excluded')},{1715,1815})

 def test_release_source_and_inventory_integrity(self):
    from urllib.parse import urlparse
    sources=load('sources')
    for key,value in sources.items():
        self.assertTrue(len(value)==2 and value[0],key)
        parsed=urlparse(value[1]);self.assertIn(parsed.scheme,('http','https'),key)
        self.assertTrue(parsed.netloc,key)
    for dataset in ['people','events','places','periods','themes','neighbors','neighborrelations','maptransitions','snapshots','relationships']:
        for record in load(dataset):
            self.assertTrue(record.get('sources') and set(record['sources'])<=set(sources),(dataset,record.get('id')))
    inventory=json.loads((ROOT/'docs/map-snapshot-inventory.json').read_text())['snapshots']
    self.assertEqual(len(inventory),39)
    self.assertEqual({s['id'] for s in inventory},{s['id'] for s in load('snapshots')})
    for s in load('snapshots'):
        item=next(i for i in inventory if i['id']==s['id'])
        self.assertEqual(item['referenceYear'],s['year'])
        self.assertEqual(item['valid'],s['valid'])
        self.assertEqual(item['status']=='withheld',bool(s.get('excluded')))

 def test_stage6_historical_corrections(self):
    people={p['id']:p for p in load('people')}
    periods={p['id']:p for p in load('periods')}
    events={e['id']:e for e in load('events')}
    themes={t['id']:t for t in load('themes')}
    self.assertEqual(people['darius2']['reigns'],[[-423,-404]])
    self.assertIn('artaxerxesII',people['darius2']['sources'])
    self.assertEqual(periods['period-ziyar']['end'],1090)
    self.assertEqual(themes['regional-ziyar']['end'],1090)
    self.assertEqual(people['ebadi']['sources'],['nobel2003'])
    self.assertEqual(events['peace03']['sources'],['nobel2003'])
    self.assertEqual(themes['regional-kandahar-1715']['precision'],'regional')
    self.assertEqual(themes['regional-tbilisi-1815']['precision'],'regional')
    self.assertEqual(themes['regional-kandahar-1715']['start'],1715)
    self.assertEqual(themes['regional-tbilisi-1815']['start'],1815)
    review=json.loads((ROOT/'docs/source-review.json').read_text())
    self.assertEqual({r['id'] for r in review['sources']},set(load('sources')))
    from collections import Counter
    self.assertEqual(dict(Counter(r['status'] for r in review['sources'])),review['summary'])
    for item in review['sources']:
        self.assertIn(item['status'],['content-checked','limited-access-or-evidence','unreviewed'])
        self.assertEqual([item['label'],item['url']],load('sources')[item['id']])

 def test_withheld_geometry_regression(self):
    # Reproduce the original contradictions on the archived geometry, not a redrawn map.
    def ring_contains(ring,x,y):
        inside=False
        for (x1,y1),(x2,y2) in zip(ring,ring[1:]+ring[:1]):
            if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1:
                inside=not inside
        return inside
    def contains(geometry,x,y):
        polys=[geometry['coordinates']] if geometry['type']=='Polygon' else geometry['coordinates']
        return any(ring_contains(p[0],x,y) and not any(ring_contains(h,x,y) for h in p[1:]) for p in polys)
    maps=load('widegeo_modern')
    snaps={s['year']:s for s in load('snapshots')}
    for year,x,y,wrong in [(1715,65.7,31.6,'Safavid Empire'),(1815,44.8,41.7,'Persia')]:
        self.assertTrue(snaps[year]['excluded'])
        self.assertTrue(any(f['properties']['NAME']==wrong and contains(f['geometry'],x,y) for f in maps[snaps[year]['geometry']]['features']))
