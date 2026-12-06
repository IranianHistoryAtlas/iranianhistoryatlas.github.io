"""Exercise the hosted build at a project-subdirectory URL and offline."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from tempfile import TemporaryDirectory
import json
import os
import shutil
import threading
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as temp:
    shutil.copytree(ROOT/'dist',Path(temp)/'iranian-history-atlas')
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=temp))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        base=f'http://127.0.0.1:{server.server_port}/iranian-history-atlas/'
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
            for width in (390,1380):
                context=browser.new_context(viewport={'width':width,'height':930},has_touch=width<500)
                page=context.new_page()
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                page.goto(base)
                assert page.locator('#year').inner_text()=='500'
                manifest=page.request.get(base+'manifest.webmanifest')
                assert manifest.ok
                data=manifest.json()
                assert data['start_url']==data['scope']=='./' and data['display']=='standalone'
                for icon in data['icons']:
                    assert page.request.get(base+icon['src']).ok
                assert page.request.get(base+'icons/apple-touch-icon.png').ok
                assert page.request.get(base+'NOTICE.txt').ok
                page.wait_for_function('!!navigator.serviceWorker.controller',timeout=30000)
                assert page.evaluate('navigator.serviceWorker.controller.scriptURL').startswith(base)
                page.locator('#later').click()
                assert page.locator('#year').inner_text()=='499'
                page.locator('#menuToggle').click()
                assert page.locator('#authorSite').get_attribute('href')=='https://drpouyahosseini.github.io/projects.html'
                page.locator('#homeAtlas').click()
                page.wait_for_load_state('load')
                assert page.locator('#year').inner_text()=='500'
                page.wait_for_function('!!navigator.serviceWorker.controller')
                context.set_offline(True)
                page.reload()
                assert page.locator('#year').inner_text()=='500'
                page.locator('#later').click()
                assert page.locator('#year').inner_text()=='499'
                page.locator('#menuToggle').click()
                page.locator('#homeAtlas').click()
                page.wait_for_load_state('load')
                assert page.locator('#year').inner_text()=='500'
                assert not errors,errors
                context.close()
            browser.close()
    finally:server.shutdown()
print('PWA project-scope, attribution, home reset and offline checks passed.')
