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
            for x,y,*_ in coords(e['geometry']['coordinates']):self.assertTrue(12.99<=x<=86.01 and 11.99<=y<=55.01)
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
