"""Run against the portable build using Chromium and Python Playwright."""
from pathlib import Path
import os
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
    assert page.locator('#map [data-record]').count()==5 and 'Approx.' in page.locator('#legend').inner_text()
    map_box=page.locator('#map').bounding_box()
    chart_box=page.locator('#chart').bounding_box()
    assert abs(map_box['y']+map_box['height']-chart_box['y'])<=2
    badge=page.locator('.mapDate').bounding_box()
    assert abs((badge['x']+badge['width']/2)-(chart_box['x']+chart_box['width']/2))<2
    page.locator('#later').click()
    assert page.locator('#year').inner_text()=='499' and 'uncharted' in page.locator('#legend').inner_text()
    page.locator('#earlier').click()
    page.locator('#map [data-record="susa"]').click()
    assert page.locator('dialog h2').inner_text()=='Susa'
    page.locator('#close').click()
    page.locator('#search').click()
    page.locator('#query').fill('بابل')
    page.locator('#results [data-record="bab"]').click()
    assert page.locator('#year').inner_text()=='539' and page.locator('dialog h2').inner_text()=='Capture of Babylon'
    page.locator('#close').click()
    page.locator('#sources').click();page.locator('[data-year="-400"]').click()
    assert page.locator('#who').inner_text()=='Artaxerxes II'
    page.locator('#succession').click()
    chart=page.locator('#chart');chart.focus();page.keyboard.press('ArrowRight')
    assert page.locator('#year').inner_text()=='399'
    b=chart.bounding_box();x=b['x']+b['width']*.45;y=b['y']+12
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+55,y,steps=6);page.mouse.up()
    assert int(page.locator('#year').inner_text())>399
    page.locator('#language').click()
    assert page.locator('html').get_attribute('dir')=='rtl' and chart.get_attribute('dir')=='ltr'
    page.locator('#layers').click();page.locator('[data-layer="modern"]').check();page.locator('#close').click()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors,errors
    page.close()
 browser.close()
print('Desktop and mobile-width Chromium checks passed.')
