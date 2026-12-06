"""Run against the portable build using Chromium and Python Playwright."""
from pathlib import Path
import os
import base64
import textwrap
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
 for width in [1380,390]:
    page=browser.new_page(viewport={'width':width,'height':930},has_touch=width<500)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto((ROOT/'dist/index.html').as_uri())
    assert page.locator('#year').inner_text()=='500'
    page.wait_for_function("document.querySelectorAll('#map [data-record]').length >= 5")
    assert 'Approx.' in page.locator('#legend').text_content(), (width, page.locator('#legend').text_content(), errors)
    print(f'Initial map and catalogue rendered at {width}px', flush=True)
    # Full-range computational audit of the actual application resolver, not a second selector.
    if width==1380:
        audit=page.evaluate("""() => {
          let count=0, mapped=0, issues=[];
          for(let n=FIRST;n<=LAST;n++){
            if(!n)continue;
            count++;
            const s=historicalStateAt(n),m=s.mapReference;
            if(!s.primaryPeriod||!s.activePeriods.includes(s.primaryPeriod))issues.push([n,'period']);
            if(s.activeRulers.some(p=>!p.reigns.some(r=>inside(n,r))))issues.push([n,'ruler']);
            if(s.events.some(e=>e.year!==n))issues.push([n,'event']);
            if(s.neighborRelationships.some(r=>!inside(n,[r.validFrom,r.validUntil])||!s.activePeriods.includes(byId[r.iranianPolityId])||!s.activeNeighboringPolities.includes(byId[r.neighboringPolityId])))issues.push([n,'neighbor']);
            if(m){mapped++;
              if(!inside(n,m.valid)||!mapPeriodIds.get(m.id).every(id=>inside(n,[byId[id].start,byId[id].end])))issues.push([n,'map']);
              if(!mapCandidateCompatible(m,n))issues.push([n,'transition']);
              if(!mapNeighborIds.get(m.id).every(id=>inside(n,[byId[id].start,byId[id].end])))issues.push([n,'neighbor-map']);
            }
          }
          return {count,mapped,issues};
        }""")
        assert audit['count']==63026 and not audit['issues'], audit
        print('Historical state audit:',audit,flush=True)
    # Release boundary audit: independent expected sets on every relevant boundary.
    if width==1380:
        boundaries=page.evaluate("""() => {
          const values=[...periods.flatMap(p=>[p.start,p.end]),...people.flatMap(p=>p.reigns.flat()),
            ...neighbors.flatMap(p=>[p.start,p.end]),...neighborrelations.flatMap(r=>[r.validFrom,r.validUntil]),
            ...DATA.snapshots.flatMap(s=>[s.year,...s.valid]),...DATA.maptransitions.map(t=>t.year),-1,1];
          const years=[...new Set(values.flatMap(n=>[-1,0,1].map(d=>advance(n,d))))].filter(n=>n>=FIRST&&n<=LAST);
          const issues=[];
          const same=(a,b)=>a.map(p=>p.id).sort().join('|')===b.map(p=>p.id).sort().join('|');
          for(const n of years){
            const s=historicalStateAt(n);
            if(!n||s.selectedYear!==n)issues.push([n,'year']);
            if(!same(s.activePeriods,periods.filter(p=>p.start<=n&&n<=p.end)))issues.push([n,'period-set']);
            if(!same(s.activeRulers,people.filter(p=>p.reigns.some(([a,b])=>a<=n&&n<=b))))issues.push([n,'ruler-set']);
            if(!same(s.neighborRelationships,neighborrelations.filter(r=>r.validFrom<=n&&n<=r.validUntil)))issues.push([n,'relationship-set']);
            if(s.mapReference&&s.mapReference.excluded)issues.push([n,'withheld']);
          }
          const old=playSpeed;playSpeed='adaptive';
          for(const n of [...DATA.maptransitions.map(t=>t.year),...neighborrelations.flatMap(r=>[r.validFrom,advance(r.validUntil,1)])]){
            if(n<=FIRST||n>LAST)continue;
            if(nextPlaybackYear(advance(n,-1))!==n)issues.push([n,'adaptive-skip']);
          }
          playSpeed=old;
          return {tested:years.length,issues};
        }""")
        assert not boundaries['issues'],boundaries
        print('Transition boundary audit:',boundaries,flush=True)
    assert page.evaluate("!historicalStateAt(-424).activeRulers.some(r=>r.id==='darius2') && historicalStateAt(-423).activeRulers.some(r=>r.id==='darius2')")
    assert page.evaluate("historicalStateAt(1080).activePeriods.some(r=>r.id==='period-ziyar')")
    assert page.evaluate("!historicalStateAt(1091).activePeriods.some(r=>r.id==='period-ziyar')")
    # Mandatory Safavid transition regression, desktop and narrow viewport.
    assert page.evaluate("[-550,-539,-525,-330,1709,1715,1722,1801,1813,1815,1828].every(n=>resolveMapReference(n)===null)")
    assert page.evaluate("!datedMaps.some(s=>s.excluded)")
    assert page.evaluate("historicalStateAt(1300).activeNeighboringPolities.map(p=>p.id).sort().join(',')")=='neighbor-golden-horde,neighbor-mamluk'
    assert page.evaluate("historicalStateAt(2026).activeNeighboringPolities.map(p=>p.id).sort().join(',')")=='neighbor-afghanistan,neighbor-armenia,neighbor-azerbaijan,neighbor-iraq,neighbor-pakistan,neighbor-turkey,neighbor-turkmenistan'
    assert page.evaluate("historicalStateAt(1980).activeNeighboringPolities.some(p=>p.id==='neighbor-ussr')")
    assert page.evaluate("!historicalStateAt(1992).activeNeighboringPolities.some(p=>p.id==='neighbor-ussr')")
    page.evaluate("preferredPeriod=null; navigate(1643)")
    assert page.locator('#title').inner_text()=='Safavid dynasty'
    assert 'Abbas II' in page.locator('#who').text_content()
    assert page.locator('#map .territorial-path').count()==0
    assert page.locator('#borderDate').is_hidden()
    assert page.evaluate("resolveMapReference(1643)===null")
    assert page.evaluate("resolveMapReference(1649)===null")
    assert page.evaluate("historicalStateAt(1643).activeNeighboringPolities.map(p=>p.id).sort().join(',')")=='neighbor-bukhara,neighbor-mughal,neighbor-ottoman'
    assert page.locator('#chart [data-neighbor-relation]').count()==0
    page.evaluate("layers.neighbors=true;render()")
    assert page.locator('#chart [data-neighbor-relation=adj-saf-bukhara]').count()==1
    page.evaluate("openRecord('neighbor-bukhara')")
    assert page.evaluate('year')==1643
    assert 'No matching territorial reconstruction' in page.locator('#body').text_content()
    assert page.locator('#map').get_attribute('data-reconstruction-status')=='unavailable'
    page.evaluate("document.getElementById('language').click()")
    assert 'خانات بخارا' in page.locator('#body').text_content() and page.evaluate('year')==1643
    page.evaluate("document.getElementById('language').click()")
    assert 'Khanate of Bukhara' in page.locator('#body').text_content()
    page.locator('#close').click()
    page.evaluate("navigate(1650)")
    assert '1650' in page.locator('#borderDate').text_content()
    assert page.locator('#map').get_attribute('data-reference-year')=='1650'
    assert page.locator('#chart').get_attribute('data-selected-year')==page.locator('#map').get_attribute('data-selected-year')=='1650'
    assert page.locator('#map .territorial-path').count()>0
    assert page.locator('#map [data-territory=neighbor-ottoman] path').first.get_attribute('fill')==page.locator('#chart [data-neighbor-relation=adj-saf-ottoman]').get_attribute('fill')
    page.evaluate("document.querySelector('#map [data-territory=neighbor-ottoman]').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
    assert page.evaluate('year')==1650
    assert page.locator('#map [data-territory=neighbor-ottoman].is-selected').count()>0
    assert page.locator('#chart [data-record=neighbor-ottoman].is-selected').count()>0
    assert 'Changing frontier zone' in page.locator('#body').text_content()
    page.locator('#close').click()
    page.evaluate("lang='fa';render()")
    assert 'حکومت‌های همسایه' in page.locator('#chart').text_content()
    page.evaluate("lang='en';render()")
    if width==1380:
        out=ROOT/'mobile-preview';out.mkdir(exist_ok=True)
        page.screenshot(path=str(out/'desktop-safavid-1650.jpg'),animations='disabled',type='jpeg',quality=78)
    page.evaluate("navigate(999)")
    assert page.evaluate("historicalStateAt(999).activeNeighboringPolities.some(p=>p.id==='neighbor-qarakhanid')")
    assert page.locator('#chart [data-neighbor-relation=adj-saman-qarakhanid]').count()==1
    page.evaluate("navigate(2026)")
    assert page.locator('#chart [data-neighbor-relation=adj-republic-pakistan]').count()==1
    if width==1380:
        page.screenshot(path=str(out/'desktop-modern-context.jpg'),animations='disabled',type='jpeg',quality=78)
    page.evaluate("layers.neighbors=false;remember('layers',JSON.stringify(layers));selectedRecord=null;navigate(-500)")
    if width==1380:
        # Representative desktop capture from the exact tested source, not a reconstruction.
        page.set_viewport_size({'width':1440,'height':920})
        page.wait_for_function("document.querySelector('#map').clientWidth>=1438")
        page.evaluate("document.fonts.ready")
        page.screenshot(animations='disabled',type='jpeg',quality=78)
        out=ROOT/'mobile-preview';out.mkdir(exist_ok=True)
        shot=page.screenshot(path=str(out/'desktop-achaemenid.jpg'),animations='disabled',type='jpeg',quality=78)
        for line in textwrap.wrap(base64.b64encode(shot).decode(),2048):print('DESKTOP_ATLAS_PREVIEW '+line)
        page.set_viewport_size({'width':1380,'height':930})
        page.wait_for_function("document.querySelector('#map').clientWidth>=1378 && document.querySelector('#map').clientWidth<=1382")

    def open_timeline():
        if width<500 and page.locator('#mobileTimeline').get_attribute('aria-expanded')=='false':
            page.locator('#mobileTimeline').click()
    def open_tools():
        if width<500 and page.locator('#mobileTools').get_attribute('aria-expanded')=='false':
            page.locator('#mobileTools').click()
    if width<500:
        assert page.locator('#chart').is_hidden()
        assert page.locator('#contextPane').is_hidden()
    open_timeline()
    map_box=page.locator('#map').bounding_box()
    chart_box=page.locator('#chart').bounding_box()
    assert map_box['y'] < chart_box['y'] and map_box['y']+map_box['height'] >= chart_box['y']+chart_box['height']
    assert map_box['width'] >= width-2
    badge=page.locator('.mapDate').bounding_box()
    assert abs((badge['x']+badge['width']/2)-(chart_box['x']+chart_box['width']/2))<10
    # The brand remains compact until deliberately expanded.
    assert page.locator('#atlasMenu').is_hidden()
    page.locator('#menuToggle').click()
    assert page.locator('#atlasMenu').is_visible()
    page.keyboard.press('Escape')
    assert page.locator('#atlasMenu').is_hidden()
    assert page.locator('#autoFit').get_attribute('aria-pressed')=='true'
    open_tools()
    page.locator('#mplus').click()
    assert page.locator('#autoFit').get_attribute('aria-pressed')=='false'
    open_tools()
    page.locator('#autoFit').click()
    assert page.locator('#autoFit').get_attribute('aria-pressed')=='true'
    def fit_is_inside():
        return page.evaluate("""() => {
            const m=document.getElementById('map'),v=m.viewBox.baseVal;
            const [a,b,c,d]=m.dataset.fitBounds.split(',').map(Number);
            const [l,t,r,bt]=m.dataset.safeFrame.split(',').map(Number);
            const u=v.width/m.clientWidth;
            return (a-v.x)/u>=l-2 && (c-v.x)/u<=r+2 &&
                   (b-v.y)/u>=t-2 && (d-v.y)/u<=bt+2;
        }""")
    assert fit_is_inside(), (width, 'initial camera')
    # Dragging the upper grip must not alter chronological zoom or selected time.
    chart=page.locator('#chart')
    handle=page.locator('#timelineResize')
    initial_height=chart.bounding_box()['height']
    initial_span=page.evaluate('span')
    initial_year=page.evaluate('year')
    figure_count=chart.locator('[data-record]').count()
    hb=handle.bounding_box()
    x=hb['x']+hb['width']/2; y=hb['y']+hb['height']/2
    if width<500:
        cdp=page.context.new_cdp_session(page)
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        for i in range(1,7):
            cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y-85*i/6}]})
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y-85,steps=6);page.mouse.up()
    assert chart.bounding_box()['height']>initial_height+20, (width,initial_height,chart.bounding_box())
    assert page.evaluate('span')==initial_span and page.evaluate('year')==initial_year
    assert chart.locator('[data-record]').count()==figure_count
    handle.focus()
    page.keyboard.press('Home')
    assert abs(chart.bounding_box()['height']-95)<3
    page.keyboard.press('End')
    assert chart.bounding_box()['height']>initial_height
    open_timeline()
    page.locator('#fitRows').click()
    assert page.evaluate('span')==initial_span and page.evaluate('year')==initial_year
    page.wait_for_function("() => {const m=document.querySelector('#map'),v=m.viewBox.baseVal,[a,b,c,d]=m.dataset.fitBounds.split(',').map(Number),[l,t,r,bt]=m.dataset.safeFrame.split(',').map(Number),u=v.width/m.clientWidth;return (a-v.x)/u>=l-2&&(c-v.x)/u<=r+2&&(b-v.y)/u>=t-2&&(d-v.y)/u<=bt+2}")
    page.evaluate('setTimelineHeight(180)')
    open_timeline()
    speed=page.locator('#mobileSpeed' if width<500 else '#playSpeed')
    play=page.locator('#mobilePlay' if width<500 else '#play')
    assert speed.input_value()=='1'
    for multiplier in ['1','2','3','4','5']:
        speed.select_option(multiplier)
        assert page.evaluate('nextPlaybackYear(-1)')==1
        assert page.evaluate('playbackDelay()')==round(520/int(multiplier))
    open_timeline()
    play.click()
    page.wait_for_function('year > -500')
    speed.select_option('2')
    assert page.locator('#play').get_attribute('aria-pressed')=='true'
    open_timeline()
    play.click()
    assert page.locator('#play').get_attribute('aria-pressed')=='false'
    speed.select_option('adaptive')
    assert page.evaluate('playbackStride(FIRST)')>1
    assert page.evaluate("""() => {
        let n=FIRST, seen=new Set([ordinal(n)]), count=0;
        while(n<LAST && count++<100000){const next=nextPlaybackYear(n);if(next<=n||next===0)return false;n=next;seen.add(ordinal(n))}
        return n===LAST&&playbackMilestones.every(m=>seen.has(m));
    }""")
    assert page.locator('#playRate').is_visible() if width>=500 else speed.input_value()=='adaptive'
    speed.select_option('1')
    page.locator('#editYear').click()
    page.locator('#yearInput').fill('500')
    page.locator('#yearInput').press('Enter')
    initial_view=page.locator('#map').get_attribute('viewBox')
    page.locator('#browse').select_option('period-saman')
    assert fit_is_inside(), (width, 'Samanid camera')
    assert page.locator('#map').get_attribute('viewBox')!=initial_view
    page.locator('#browse').select_option('period-acha')
    page.locator('#editYear').click()
    page.locator('#yearInput').fill('500')
    page.locator('#yearInput').press('Enter')
    assert fit_is_inside(), (width, 'Achaemenid camera')
    open_tools()
    page.locator('#compare').click()
    page.locator('#compareSelect').select_option('-400')
    page.locator('#applyCompare').click()
    assert page.locator('#map .comparison-outline').count()>0
    assert '400 BCE' in page.locator('#comparisonDate').inner_text()
    open_tools()
    page.locator('#compare').click()
    page.locator('#clearCompare').click()
    assert page.locator('#map .comparison-outline').count()==0
    open_tools()
    page.locator('#layers').click()
    page.locator('[data-layer="route"]').check()
    assert page.locator('#map .route-line').count()==2
    page.locator('[data-layer="route"]').uncheck()
    page.locator('#close').click()
    page.locator('#later').click()
    assert page.locator('#year').inner_text()=='499' and '500 BCE' in page.locator('#borderDate').inner_text() and page.locator('#map .realm').is_visible()
    page.locator('#earlier').click()
    for selected,reference in [(497,500),(414,400),(500,500)]:
        page.locator('#editYear').click()
        page.locator('#yearInput').fill(str(selected))
        page.locator('#yearInput').press('Enter')
        assert page.locator('#year').inner_text()==str(selected)
        assert f'{reference} BCE' in page.locator('#borderDate').inner_text()
        assert page.locator('#map path[fill="#4c9c81"]').count()>0
    open_tools()
    page.locator('#layers').click()
    page.locator('[data-layer="borders"]').uncheck()
    assert page.locator('#borderDate').is_hidden() and page.locator('#map .realm').count()==0
    page.locator('[data-layer="borders"]').check()
    page.locator('#close').click()
    page.locator('#map [data-record="susa"]').click()
    assert page.locator('dialog h2').inner_text()=='Susa'
    assert page.locator('dialog').evaluate("el=>el.open&&!el.matches(':modal')")
    assert page.locator('#map [data-record=\"susa\"].is-selected').count()==1
    page.locator('#close').click()
    page.locator('#menuToggle').click();page.locator('#search').click()
    page.locator('#query').fill('بابل')
    page.locator('#results [data-record="bab"]').click()
    assert page.locator('#year').inner_text()=='539' and page.locator('dialog h2').inner_text()=='Capture of Babylon'
    page.locator('#close').click()
    page.locator('#menuToggle').click();page.locator('#sources').click();page.locator('[data-year="-400"]').click()
    assert page.locator('#who').inner_text()=='Artaxerxes II'
    open_timeline()
    page.locator('#succession').click()
    open_timeline()
    chart=page.locator('#chart');chart.focus();page.keyboard.press('ArrowRight')
    assert page.locator('#year').inner_text()=='399'
    b=chart.bounding_box();x=b['x']+b['width']*.45;y=b['y']+12
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+55,y,steps=6);page.mouse.up()
    assert int(page.locator('#year').inner_text())>399
    assert page.locator('#map .realm').is_visible() and page.locator('#borderDate').is_visible()
    page.locator('#menuToggle').click();page.locator('#language').click()
    assert page.locator('html').get_attribute('dir')=='rtl' and chart.get_attribute('dir')=='ltr'
    open_tools()
    page.locator('#layers').click();page.locator('[data-layer="modern"]').check();page.locator('#close').click()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    for option in page.locator('#browse option').evaluate_all('(opts)=>opts.map(o=>o.value)'):
        page.locator('#browse').select_option(option)
        assert page.locator('#title').inner_text() and page.locator('#who').inner_text()
        assert page.locator('#browse').input_value()==option
        assert fit_is_inside(), (width, option)
    page.locator('#menuToggle').click();page.locator('#language').click()
    page.locator('#browse').select_option('period-arsacid')
    page.locator('#editYear').click();page.locator('#yearEra').select_option('-1')
    page.locator('#yearInput').fill('1');page.locator('#yearInput').press('Enter')
    page.locator('#later').click()
    assert page.locator('#year').inner_text()=='1' and page.locator('#era').inner_text()=='CE'
    page.locator('#earlier').click()
    assert page.locator('#year').inner_text()=='1' and page.locator('#era').inner_text()=='BCE'
    page.locator('#menuToggle').click();page.locator('#whole').click()
    assert page.locator('#chart [data-record^="period-"]').count()==page.locator('#browse option').count()
    assert page.locator('#wideFigures').is_visible()
    open_timeline()
    page.locator('#wideFigures').click()
    assert page.locator('#chart [data-record="cyrus"]').count()==1
    open_timeline()
    page.locator('#wideFigures').click()
    page.evaluate('setTimelineHeight(180)')
    page.locator('#menuToggle').click();page.locator('#search').click();page.locator('#query').fill('۲۰۲۶');page.locator('[data-year="2026"]').click()
    assert page.locator('#title').inner_text()=='Islamic Republic of Iran' and page.locator('#later').is_disabled()
    page.locator('#menuToggle').click();page.locator('#search').click();page.locator('#query').fill('Ferdowsi')
    page.locator('#results [data-record="ferdowsi"]').click()
    page.locator('.artifact img').scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('.artifact img')?.naturalWidth>0")
    page.locator('#close').click()
    page.locator('#menuToggle').click();page.locator('#search').click();page.locator('#query').fill('Pasargadae')
    page.locator('#results [data-record="pasargadae"]').click()
    assert page.locator('dialog h2').inner_text()=='Pasargadae'
    assert page.locator('#map [data-record="pasargadae"].is-selected').count()==1
    page.locator('#close').click()
    if page.locator('#timePane').evaluate("el=>el.classList.contains('compact-time')"):
        open_timeline()
        page.locator('#toggleTimeline').click()
    open_timeline()
    page.locator('#toggleTimeline').click()
    assert page.locator('#timePane').evaluate("el=>el.classList.contains('compact-time')")
    open_timeline()
    page.locator('#toggleTimeline').click()
    page.locator('#menuToggle').click();page.locator('#search').click();page.locator('#query').fill('Persepolis Fortification Archive')
    page.locator('#results [data-record="persepolis-tablets"]').click()
    assert page.locator('dialog h2').inner_text()=='Persepolis Fortification Archive'
    assert page.locator('#map [data-record="persepolis-tablets"]').count()==1
    page.locator('#close').click()
    page.evaluate('setTimelineHeight(240)')
    open_timeline()
    speed.select_option('3')
    page.reload()
    open_timeline()
    assert speed.input_value()=='3'
    assert page.evaluate('timelineHeight')==240
    assert not errors,errors
    page.close()
 browser.close()
print('Desktop and mobile-width Chromium checks passed.')
