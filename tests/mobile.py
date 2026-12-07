"""Mobile workspace regression tests, including touch, small screens and RTL."""
from pathlib import Path
import os
import base64
import textwrap
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
    for width,height in [(390,844),(320,568),(360,640),(430,932),(844,390)]:
        context=browser.new_context(viewport={'width':width,'height':height},has_touch=True,is_mobile=True,device_scale_factor=1)
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto((ROOT/'dist/index.html').as_uri())
        page.wait_for_function("document.querySelectorAll('#map [data-record]').length >= 5")
        if width==390:
            out=ROOT/'mobile-preview';out.mkdir(exist_ok=True)
            shot=page.screenshot(path=str(out/'phone-default.jpg'),type='jpeg',quality=78,animations='disabled')
            for line in textwrap.wrap(base64.b64encode(shot).decode(),2048):print('MOBILE_PREVIEW_CHUNK '+line)
        assert page.locator('#mobileRail').is_visible(), (width,height)
        assert page.locator('#contextPane').is_hidden()
        assert page.locator('#chart').is_hidden()
        assert page.locator('#map').bounding_box()['height']<=height+2
        assert page.locator('#timePane').bounding_box()['height']<=105
        assert page.locator('#mobilePlay').is_visible() and page.locator('#mobileSpeed').is_visible()
        assert page.locator('#mobileRulerName').inner_text()=='Darius I'
        assert page.locator('#browse').is_visible()
        brand=page.locator('#menuToggle').bounding_box()
        browse=page.locator('#browse').bounding_box()
        assert brand['x']+brand['width']<=browse['x']+1
        assert abs(brand['y']-browse['y'])<35
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        def checkfit():
            return page.evaluate("""() => {
                const m=document.getElementById('map'),v=m.viewBox.baseVal;
                const [a,b,c,d]=m.dataset.fitBounds.split(',').map(Number);
                const [l,t,r,bt]=m.dataset.safeFrame.split(',').map(Number);
                const u=v.width/m.clientWidth;
                return (a-v.x)/u>=l-2 && (c-v.x)/u<=r+2 &&
                       (b-v.y)/u>=t-2 && (d-v.y)/u<=bt+2;
            }""")
        page.wait_for_function("() => {const m=document.querySelector('#map');return m.dataset.safeFrame && +m.dataset.safeFrame.split(',')[3]>innerHeight/2}")
        assert checkfit(), (width,height,'initial')
        if width==390:
            assert page.evaluate("""() => {
                const realm=[...document.querySelectorAll('#map .realm')].find(x=>x.textContent==='Achaemenid Empire');
                const city=[...document.querySelectorAll('#map .mapname')].find(x=>x.textContent==='Ecbatana');
                if(!realm||!city)return false;
                if(city.getAttribute('visibility')==='hidden')return true;
                const a=realm.getBoundingClientRect(),b=city.getBoundingClientRect();
                return a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top;
            }"""), 'realm and city labels overlap'

        before=page.locator('#map').get_attribute('viewBox')
        page.locator('#mobileContext').tap()
        assert page.locator('#contextPane').is_visible()
        assert 'Darius I' in page.locator('#mobileRulerList').inner_text()
        assert page.locator('#desc').is_hidden()
        page.locator('#mobileMoreContext').tap()
        assert page.locator('#desc').is_visible()
        page.locator('#mobileMoreContext').tap()
        assert page.locator('#desc').is_hidden()
        assert page.locator('#legend').is_hidden()
        page.locator('#mobileLegend').tap()
        assert page.locator('#legend').is_visible() and page.locator('#who').is_hidden()
        assert 'Approx. extent' in page.locator('#legend').inner_text()
        assert page.locator('#contextPane').bounding_box()['width']<=225
        assert page.locator('#contextPane').bounding_box()['height']<=height*.35+2
        page.locator('#mobileContextClose').tap()
        assert page.locator('#contextPane').is_hidden()
        assert page.locator('#map').get_attribute('viewBox')==before
        page.locator('#mobileRulerName').tap()
        assert page.locator('#mobileRulerList button').first.is_visible()
        page.locator('#mobileRulerList button').first.tap()
        assert page.locator('dialog h2').inner_text()=='Darius I'
        page.locator('#close').tap()
        page.locator('#mobileTools').tap()
        assert page.locator('#layers').is_visible() and page.locator('#compare').is_visible()
        page.locator('#mplus').tap()
        assert page.locator('#autoFit').get_attribute('aria-pressed')=='false'
        page.locator('#autoFit').tap()
        assert page.locator('#autoFit').get_attribute('aria-pressed')=='true'
        page.locator('#mobileTools').tap()
        assert page.locator('#layers').is_hidden()
        page.locator('#mobileContext').tap()
        # Tap the fixed date button rather than a historical marker: outside tap must collapse the panel.
        page.locator('#later').tap()
        assert page.locator('#contextPane').is_hidden() and page.locator('#year').inner_text()=='499'
        page.locator('#mobileTimeline').tap()
        assert page.locator('#chart').is_visible() and page.locator('#mobilePlay').is_visible()
        page.locator('#mobileSpeed').select_option('adaptive')
        assert page.locator('#playSpeed').input_value()=='adaptive'
        page.locator('#mobilePlay').tap()
        assert page.locator('#play').get_attribute('aria-pressed')=='true'
        page.locator('#mobilePlay').tap()
        assert page.locator('#play').get_attribute('aria-pressed')=='false'
        assert page.locator('#timePane').bounding_box()['y']>=-1
        page.locator('#mobileTimeline').tap()
        assert page.locator('#chart').is_hidden()
        page.locator('#mobilePlay').tap()
        assert page.locator('#mobilePlay').get_attribute('aria-pressed')=='true'
        page.locator('#mobilePlay').tap()
        page.locator('#browse').select_option('period-safavid')
        assert page.locator('#title').inner_text()=='Safavid dynasty'
        assert checkfit(), (width,height,'period')
        page.locator('#menuToggle').tap()
        page.locator('#language').tap()
        assert page.locator('html').get_attribute('dir')=='rtl'
        # Persian map labels must not inherit Latin-script tracking or italic fallback.
        assert page.evaluate("""() => {
            const labels=[...document.querySelectorAll('#map .realm,#map .region')];
            return labels.length>0 && labels.every(el=>{
                const s=getComputedStyle(el);
                return ['normal','0px'].includes(s.letterSpacing) &&
                       s.direction==='rtl' && s.fontStyle==='normal' &&
                       s.fontFamily.includes('Geeza Pro');
            });
        }"""), (width,height,'Persian SVG typography')
        # A Persian word must fit on one line inside the wider rail.
        assert page.evaluate("""() => {
            const button=document.querySelector('#mobileContext');
            const label=document.querySelector('#mobileContextLabel');
            const range=document.createRange();range.selectNodeContents(label);
            const rect=range.getBoundingClientRect(),box=button.getBoundingClientRect();
            return getComputedStyle(button).whiteSpace==='nowrap' &&
                   rect.left>=box.left-1 && rect.right<=box.right+1 &&
                   range.getClientRects().length===1;
        }"""), (width,height,'Persian ruler shortcut')
        page.locator('#mobileLegend').tap()
        assert page.locator('#legend').is_visible()
        rail=page.locator('#mobileRail').bounding_box()
        pane=page.locator('#contextPane').bounding_box()
        assert pane['x']>=rail['x']+rail['width']-1, (width,height,'Persian panel overlaps rail')
        page.locator('#mobileContextClose').tap()
        assert page.locator('#contextPane').is_hidden()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        assert not errors,errors
        # Evidence of the actual initial mobile layout for review.
        page.locator('#menuToggle').tap()
        page.locator('#language').tap()
        page.reload()
        page.wait_for_function("document.querySelectorAll('#map [data-record]').length >= 5")
        if width==390:
            out=ROOT/'mobile-preview';out.mkdir(exist_ok=True)
            page.screenshot(path=str(out/'phone-default.png'),animations='disabled')
            page.locator('#mobileContext').tap()
            page.screenshot(path=str(out/'phone-context.png'),animations='disabled')
            page.locator('#mobileContextClose').tap()
            page.locator('#mobileTimeline').tap()
            page.screenshot(path=str(out/'phone-timeline.png'),animations='disabled')
        print(f'Mobile workspace passed {width}x{height}',flush=True)
        context.close()
    browser.close()
