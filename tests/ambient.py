"""Check the real optional audio asset when supplied, without forcing a network download on startup."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import os, threading, hashlib
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
asset=ROOT/'audio/ambient.mp3'
assert asset.is_file(), 'The release soundtrack must exist under the exact lowercase filename.'
assert hashlib.sha256(asset.read_bytes()).hexdigest()=='2c6b6bc8f5dc882c9f09150d3c270b36a9953c8739d228cb317dd4564469701c', 'Unexpected soundtrack contents'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(ROOT/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for width in (390,1380):
            page=browser.new_page(viewport={'width':width,'height':844},has_touch=width<500)
            requests=[];errors=[]
            page.on('request',lambda r:requests.append(r.url))
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.add_init_script("""(() => {
                const Original=window.Audio;
                window.Audio=function(...args){const audio=new Original(...args);window.testAmbient=audio;return audio};
                window.Audio.prototype=Original.prototype;
            })()""")
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.locator('#menuToggle').click()
            toggle=page.locator('#ambientToggle')
            page.wait_for_function('window.testAmbient && !testAmbient.paused && testAmbient.currentTime>0',timeout=20000)
            if not asset.exists():
                assert toggle.is_hidden()
                assert not errors,errors
                page.close()
                continue
            assert (ROOT/'dist/audio/ambient.mp3').read_bytes()==asset.read_bytes()
            assert toggle.is_visible() and toggle.get_attribute('aria-pressed')=='true'
            assert page.evaluate('testAmbient.loop')
            assert any('/audio/ambient.mp3' in u for u in requests)
            assert toggle.get_attribute('aria-pressed')=='true'
            if width<500:
                page.locator('#menuToggle').click()
                page.locator('#mobileSound').click()
                page.locator('#menuToggle').click()
            else:toggle.click()
            assert page.evaluate('testAmbient.paused')
            assert toggle.get_attribute('aria-pressed')=='false'
            page.locator('#language').click()
            page.locator('#menuToggle').click()
            assert 'صدای' in toggle.inner_text()
            page.reload()
            page.locator('#menuToggle').click()
            assert toggle.get_attribute('aria-pressed')=='false'
            assert page.evaluate('!window.testAmbient || testAmbient.paused')
            toggle.click()
            page.wait_for_function('window.testAmbient && !testAmbient.paused && testAmbient.currentTime>0',timeout=20000)
            toggle.click()
            assert not errors,errors
            page.close()
        # Simulate the autoplay rejection that occurs on browsers requiring a gesture.
        # The first explicit speaker tap must START rather than mute the sound.
        for width in (390,1380):
            page=browser.new_page(viewport={'width':width,'height':844},has_touch=width<500)
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.add_init_script("""(() => {
                const Original=window.Audio;
                window.Audio=function(...args){
                    const audio=new Original(...args);window.testAmbient=audio;
                    const play=audio.play.bind(audio);
                    audio.play=()=>{if(!navigator.userActivation.hasBeenActive)return Promise.reject(new DOMException('Gesture required','NotAllowedError'));return play()};
                    return audio;
                };
                window.Audio.prototype=Original.prototype;
            })()""")
            page.goto(f'http://127.0.0.1:{server.server_port}/')
            page.wait_for_function("document.querySelector('#ambientToggle').getAttribute('aria-label')==='Start quiet background sound'")
            assert page.locator('#mobileSound').get_attribute('aria-pressed')=='false'
            page.evaluate("window.dispatchEvent(new Event('pageshow'))")
            assert page.locator('#ambientToggle').get_attribute('aria-label')=='Start quiet background sound'
            assert page.evaluate('testAmbient.paused')
            if width<500:
                toggle=page.locator('#mobileSound')
                toggle.click()
            else:
                # The menu click is itself a valid first gesture, so it starts playback.
                page.locator('#menuToggle').click()
                toggle=page.locator('#ambientToggle')
            page.wait_for_function('window.testAmbient && !testAmbient.paused && testAmbient.currentTime>0',timeout=20000)
            assert toggle.get_attribute('aria-pressed')=='true'
            toggle.click()
            assert page.evaluate('testAmbient.paused')
            assert toggle.get_attribute('aria-pressed')=='false'
            assert not errors,errors
            page.close()
        browser.close()
finally:server.shutdown()
print('Ambient control and playback checks passed.' if asset.exists() else 'Optional ambient asset absent: hidden control and no audio requests verified. Upload the recording before release.')
