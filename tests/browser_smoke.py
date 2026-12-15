"""Optional browser check: pip install playwright; set a local Chromium path if needed."""
import os
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
Path('test-results').mkdir(exist_ok=True)
from playwright.sync_api import sync_playwright, expect
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(Path(__file__).resolve().parents[1] / 'site')))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,**({'executable_path':os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {}),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':1050})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(base)
 page.get_by_text('Pick a door to open').wait_for()
 page.screenshot(path='test-results/home.png',full_page=True)
 page.locator('#nav').get_by_role('link',name='Discovery garden').click()
 expect(page.locator('#results .card').nth(25)).to_be_attached()
 page.get_by_role('searchbox').fill('latency')
 expect(page.locator('#results .card').nth(1)).to_be_attached()
 page.get_by_role('searchbox').fill('')
 page.locator('[data-save]').first.click()
 page.get_by_role('button',name='My collection',exact=False).click()
 expect(page.locator('#results .card')).to_have_count(1)
 page.reload()
 page.get_by_role('searchbox').wait_for()
 expect(page.locator('[data-save][aria-pressed=true]')).to_have_count(1)
 page.locator('#nav').get_by_role('link',name='Skill library').click()
 page.locator('[data-step]').first.check()
 page.reload()
 page.locator('[data-step]').first.wait_for()
 expect(page.locator('[data-step]').first).to_be_checked()
 page.locator('#nav').get_by_role('link',name='Daily desk').click()
 page.locator('[data-habit]').first.click()
 expect(page.locator('[data-habit]').first).to_have_attribute('aria-pressed','true')
 page.get_by_label('A private thought for today').fill('a private reflection')
 page.get_by_role('button',name='Save reflection').click()
 page.locator('#nav').get_by_role('link',name='Portfolio shelf').click()
 page.get_by_label('Project title',exact=True).fill('My actual project')
 page.get_by_role('button',name='Save private draft').click()
 with page.expect_download() as d:
  page.get_by_role('button',name='Export case study .md').click()
 assert d.value.suggested_filename=='my-project-case-study.md'
 page2=b.new_context().new_page()
 page2.goto(base+'/#portfolio')
 page2.get_by_label('Project title',exact=True).wait_for()
 assert page2.get_by_label('Project title',exact=True).input_value()==''
 page.set_viewport_size({'width':390,'height':844})
 for route in ['home','discover','learn','practice','build','portfolio']:
  page.goto(base+'/#'+route)
  expect(page.locator('#nav a[aria-current=page]')).to_have_attribute('href','#'+route)
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),route+' overflows'
 page.goto(base+'/#home')
 page.screenshot(path='test-results/mobile.png',full_page=True)
 assert not errors,errors
 print('PASS: routes, search, bookmarks, persistence, habits, draft export, visitor isolation, mobile layout; no JS errors')
 b.close()

