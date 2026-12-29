"""Exercise real WebGL, movement, book flipping, shared progress, and a touch viewport."""
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

Path('test-results').mkdir(exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'site')))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    try:
        page.goto(base+'/play/')
        expect(page.locator('body')).to_have_attribute('data-world','ready',timeout=30000)
        page.get_by_role('button',name='Step into your world').click()
        page.locator('#world').focus()
        page.wait_for_timeout(900)
        page.screenshot(path='test-results/world-desktop.png')
        start=float(page.locator('#world').get_attribute('data-player-z'))
        page.keyboard.down('KeyW')
        page.wait_for_function('(start)=>Math.abs(Number(document.getElementById("world").dataset.playerZ)-start)>.7',arg=start,timeout=15000)
        page.keyboard.up('KeyW')
        page.keyboard.press('Space')
        page.wait_for_function('Number(document.getElementById("world").dataset.playerY)>.1',timeout=5000)
        page.wait_for_function('Number(document.getElementById("world").dataset.playerY)===0',timeout=10000)
        page.get_by_role('button',name='Places',exact=False).click()
        page.locator('[data-walk=library]').click()
        expect(page.locator('#panel')).to_be_visible(timeout=45000)
        expect(page.locator('#panel h2')).to_have_text('Reliable software')
        page.get_by_role('button',name='Next page',exact=True).click()
        expect(page.locator('#page-count')).to_contain_text('Lesson',timeout=5000)
        page.get_by_role('button',name='I tried this lesson').click()
        expect(page.locator('#complete-lesson')).to_contain_text('Lesson completed')
        assert page.evaluate("JSON.parse(localStorage.getItem('orbit-house-private-v1')).steps['swe-0']") is True
        page.screenshot(path='test-results/world-book.png')
        page.get_by_role('button',name='Close interaction').click()
        page.get_by_role('button',name='Decorate',exact=False).click()
        page.locator('#base-wardrobe').click()
        page.locator('[data-theme=lavender]').click()
        expect(page.locator('[data-theme=lavender]')).to_have_attribute('aria-pressed','true')
        page.get_by_role('button',name='Close interaction').click()
        page.get_by_role('link',name='Dashboard view').click()
        page.goto(base+'/#learn')
        expect(page.locator('[data-step=swe-0]')).to_be_checked()
        page.goto(base+'/play/')
        expect(page.locator('body')).to_have_attribute('data-world','ready')
        assert page.evaluate("JSON.parse(localStorage.getItem('orbit-world-v1')).theme")=='lavender'
        page.get_by_role('button',name='Step into your world').click()
        page.set_viewport_size({'width':390,'height':844})
        expect(page.locator('#touch-pad')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.locator('#world').evaluate('canvas => canvas.clientWidth === innerWidth')
        assert page.locator('.topbar').evaluate('bar => bar.getBoundingClientRect().bottom <= document.querySelector(".location").getBoundingClientRect().top')
        assert page.locator('.top-actions').evaluate('row => row.scrollWidth <= row.clientWidth')
        page.screenshot(path='test-results/world-mobile.png')
        page.set_viewport_size({'width':1440,'height':1000})
        page.get_by_role('button',name='Places',exact=False).click()
        page.locator('[data-walk=systems-city]').click()
        expect(page.locator('#panel h2')).to_have_text('Systems City',timeout=45000)
        expect(page.get_by_role('link',name='Open this learning collection')).to_have_attribute('href','../#studio/api-reliability')
        page.get_by_role('button',name='Close interaction').click()
        page.screenshot(path='test-results/world-outer-district.png')
        page.get_by_role('button',name='Places',exact=False).click()
        page.locator('[data-walk=container-dock]').click()
        expect(page.locator('#panel h2')).to_have_text('Container Dock',timeout=45000)
        expect(page.get_by_role('link',name='Open this learning collection')).to_have_attribute('href','../#studio/docker')
        page.get_by_role('link',name='Open this learning collection').click()
        expect(page.get_by_role('heading',name='Docker: image, container and volume')).to_be_visible()

        page.goto(Path('test-results/little-orbit-3d-preview.html').resolve().as_uri())
        expect(page.locator('body')).to_have_attribute('data-world','ready',timeout=30000)
        assert not errors,errors
        print('PASS: real WebGL, movement, hop, navigation, page flip, completion, dashboard sync, decor persistence, mobile controls')
    finally:
        if errors:
            print('Browser errors:',errors)
        page.screenshot(path='test-results/world-last-state.png')
        browser.close()
        server.shutdown()
