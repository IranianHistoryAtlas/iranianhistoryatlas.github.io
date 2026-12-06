"""Build the portable static application with the Python standard library."""
from pathlib import Path
import base64
import json
import sys
ROOT=Path(__file__).resolve().parents[1]
def datasets(folder):
    return {f.stem:json.loads(f.read_text()) for f in (ROOT/folder).glob('*.json')}
def build(output):
    data=datasets('data')
    geo=datasets('geo')
    # Wider source reconstructions supersede regional extracts in the portable build.
    for key in list(data):
        if key.startswith('widegeo_'):
            geo.update(data.pop(key))
    for item in data['artifacts']:
        jpg=(ROOT/'images'/(item['id']+'.jpg')).read_bytes()
        item['image']='data:image/jpeg;base64,'+base64.b64encode(jpg).decode()
    relief=base64.b64encode((ROOT/'geo/relief.jpg').read_bytes()).decode()
    assignments={'DATA':data,'GEO':geo,'RELIEF':'data:image/jpeg;base64,'+relief}
    encoded='\n'.join('const '+key+'='+json.dumps(value,ensure_ascii=False).replace('<','\\u003c')+';' for key,value in assignments.items())
    scripts=['src/core.js','src/map/map.js','src/timeline/timeline.js','src/app.js']
    template=(ROOT/'index.template.html').read_text()
    html=template.replace('/*STYLE*/',(ROOT/'styles/atlas.css').read_text()).replace('/*DATA*/',encoded).replace('/*APP*/','\n'.join((ROOT/i).read_text() for i in scripts))
    output.parent.mkdir(exist_ok=True,parents=True)
    output.write_text(html)
if __name__=='__main__':build(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'dist/index.html')
