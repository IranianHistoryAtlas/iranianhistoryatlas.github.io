"""Stage 7 viewport, label and screenshot checks against the actual built atlas."""
import os,base64,textwrap
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'mobile-preview'
OUT.mkdir(exist_ok=True)
URL=(ROOT/'dist/index.html').as_uri()
def capture(page,name):
    page.evaluate("document.fonts.ready")
    page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    shot=page.screenshot(path=str(OUT/(name+'.jpg')),type='jpeg',quality=72,animations='disabled')
    for line in textwrap.wrap(base64.b64encode(shot).decode(),2048):
        print('VISUAL7 '+name+' '+line,flush=True)
def no_overflow(page):
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
def check_map_labels(page):
    assert page.evaluate("""() => {
      const realm=[...document.querySelectorAll('#map .realm')].find(x=>x.textContent==='Achaemenid Empire');
      const city=[...document.querySelectorAll('#map .mapname')].find(x=>x.textContent==='Ecbatana');
      if(!realm||!city)return false;
      if(city.getAttribute('visibility')==='hidden')return true;
      const a=realm.getBoundingClientRect(),b=city.getBoundingClientRect();
      return a.right<=b.left || b.right<=a.left || a.bottom<=b.top || b.bottom<=a.top;
    }"""),'Achaemenid label overlaps Ecbatana'
def open_context(page,year,window=130):
    page.evaluate(f"preferredPeriod=null; layers.neighbors=true; span={window}; navigate({year}); if(mobileLayout.matches)setMobileTimeline(true); fitTimelineRows();")
    page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    assert page.locator('#chart').is_visible()
    assert page.locator('#chart').get_attribute('data-selected-year')==str(year)
    assert page.locator('#map').get_attribute('data-selected-year')==str(year)
    no_overflow(page)
    if page.viewport_size['height']<=680:
        assert page.evaluate("""() => {
          const hud=document.querySelector('#hud').getBoundingClientRect(),
                pane=document.querySelector('#timePane').getBoundingClientRect(),
                controls=document.querySelector('#timePane .controls').getBoundingClientRect(),
                chart=document.querySelector('#chart').getBoundingClientRect();
          return pane.top-hud.bottom>=60 && controls.bottom<=innerHeight+1 && chart.height>=70;
        }"""),('compact chronology consumes map space or clips controls',page.viewport_size)
def check_neighbor_labels(page,ids):
    heading=page.locator('#chart [data-neighbor-heading]')
    assert heading.count()==1
    assert heading.evaluate("el=>{const b=el.getBBox();return b.x>=-1 && b.x+b.width<=el.ownerSVGElement.viewBox.baseVal.width+1}"),'heading clipped'
    for id in ids:
        label=page.locator(f'#chart [data-neighbor-label="{id}"]')
        assert label.count()==1,id
        assert label.text_content().strip(),id
        assert label.evaluate("""el=>{const b=el.getBBox();const svg=el.ownerSVGElement.viewBox.baseVal;
          return b.x>=-1 && b.x+b.width<=svg.width+1}"""),(id,'label clipped horizontally')
    assert page.evaluate("""() => {
      const a=[...document.querySelectorAll('#chart [data-neighbor-label]')].map(e=>e.getBBox());
      return a.every((r,i)=>a.every((s,j)=>i===j||r.y+r.height<=s.y||s.y+s.height<=r.y));
    }"""),'neighbor labels overlap vertically'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
    for width,height in [(1440,920),(390,844),(320,568),(844,390)]:
        mobile=width<500 or height<500
        context=browser.new_context(viewport={'width':width,'height':height},has_touch=mobile,is_mobile=mobile,device_scale_factor=1)
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(URL)
        page.wait_for_function("document.querySelectorAll('#map [data-record]').length >= 5")
        page.evaluate("document.fonts.ready")
        check_map_labels(page)
        no_overflow(page)
        assert page.locator('#reset svg').count()==page.locator('#expandMap svg').count()==1
        if width==1440:capture(page,'stage7-desktop-500bce')
        open_context(page,1650)
        check_neighbor_labels(page,['neighbor-ottoman','neighbor-mughal','neighbor-bukhara'])
        if width==1440:
            capture(page,'stage7-desktop-1650')
        if width==390:
            capture(page,'stage7-phone-1650')
        if width==320:
            capture(page,'stage7-small-phone-1650')
        page.evaluate("document.getElementById('language').click(); document.getElementById('theme').click()")
        assert page.locator('html').get_attribute('dir')=='rtl'
        assert page.locator('html').get_attribute('data-dark') is not None
        check_neighbor_labels(page,['neighbor-ottoman','neighbor-mughal','neighbor-bukhara'])
        no_overflow(page)
        if width==390:capture(page,'stage7-phone-persian-dark')
        if width==844:capture(page,'stage7-landscape-persian-dark')
        page.evaluate("document.getElementById('language').click(); document.getElementById('theme').click()")
        open_context(page,1643)
        assert page.locator('#map').get_attribute('data-reconstruction-status')=='unavailable'
        assert 'Abbas II' in page.locator('#who').text_content()
        check_neighbor_labels(page,['neighbor-ottoman','neighbor-mughal','neighbor-bukhara'])
        if width==1440:capture(page,'stage7-desktop-1643')
        page.evaluate("openRecord('neighbor-bukhara')")
        assert 'No matching territorial reconstruction' in page.locator('#body').text_content()
        assert page.locator('#close').is_visible()
        if width==390:capture(page,'stage7-phone-bukhara-detail')
        page.locator('#close').click()
        open_context(page,2026,100)
        check_neighbor_labels(page,['neighbor-afghanistan','neighbor-armenia','neighbor-azerbaijan','neighbor-iraq','neighbor-pakistan','neighbor-turkey','neighbor-turkmenistan'])
        if width==1440:capture(page,'stage7-desktop-2026')
        assert not errors,errors
        print(f'Stage 7 visual layout checks passed: {width}x{height}',flush=True)
        context.close()
    browser.close()
