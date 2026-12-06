"""Build the portable static application with the Python standard library."""
from pathlib import Path
import base64
import json
import sys
import hashlib
import shutil
from urllib.parse import quote
from icons import png_icon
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
    icon=(ROOT/'pwa/icon.svg').read_text(encoding='utf-8').strip()
    html=html.replace('/*ICON_DATA*/','data:image/svg+xml,'+quote(icon,safe='')).replace('/*BRAND_ICON*/',icon.replace('<svg ', '<svg class="atlas-logo" aria-hidden="true" ',1))
    output.parent.mkdir(exist_ok=True,parents=True)
    html=html.replace('/*PWA*/',(ROOT/'pwa/client.js').read_text(encoding='utf-8'))
    ambient=ROOT/'audio'/'ambient.mp3'
    has_ambient=output.name=='index.html' and ambient.is_file()
    html=html.replace('/*AMBIENT*/',(ROOT/'pwa/ambient.js').read_text(encoding='utf-8').replace('/*AVAILABLE*/','true' if has_ambient else 'false'))
    output.write_text(html,encoding='utf-8')
    # The canonical build is index.html; the custom single-file output remains portable.
    if output.name!='index.html':return
    out=output.parent
    # Publish crawler discovery and Google ownership verification files.
    for name in ('robots.txt', 'sitemap.xml', 'googled2e5da6be79bd23d.html'):
        shutil.copyfile(ROOT/name,out/name)
    icons=out/'icons';icons.mkdir(exist_ok=True)
    shutil.copyfile(ROOT/'pwa/icon.svg',icons/'icon.svg')
    for name,size,maskable in [('icon-192.png',192,False),('icon-512.png',512,False),('maskable-512.png',512,True),('apple-touch-icon.png',180,False)]:
        png_icon(icons/name,size,maskable)
    for source,dest in [('pwa/manifest.webmanifest','manifest.webmanifest'),('NOTICE.txt','NOTICE.txt'),('LICENSE','LICENSE.txt'),('docs/credits.md','CREDITS.md')]:
        shutil.copyfile(ROOT/source,out/dest)
    if has_ambient:
        (out/'audio').mkdir(exist_ok=True)
        shutil.copyfile(ambient,out/'audio/ambient.mp3')
    elif (out/'audio/ambient.mp3').exists():
        (out/'audio/ambient.mp3').unlink()
    worker=(ROOT/'pwa/sw.js').read_text(encoding='utf-8')
    digest=hashlib.sha256(worker.encode())
    for path in sorted([output,out/'manifest.webmanifest',out/'NOTICE.txt',out/'LICENSE.txt',out/'CREDITS.md',*icons.iterdir()]):digest.update(path.read_bytes())
    (out/'sw.js').write_text(worker.replace('/*VERSION*/',digest.hexdigest()[:20]),encoding='utf-8')
if __name__=='__main__':build(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'dist/index.html')
