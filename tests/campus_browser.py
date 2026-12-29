"""Real runtimes, private textbook extraction and a connected, customisable town."""
import json,threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
Path('test-results').mkdir(exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1]/'site')))
threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
labs={e['id']:e for e in json.loads(Path('content/labs.json').read_text())['exercises']}
def pdf_fixture():
 text=b'BT /F1 12 Tf 40 720 Td (Idempotency keeps repeated delivery from applying the same business operation twice.) Tj ET'
 objects=[b'<< /Type /Catalog /Pages 2 0 R >>',b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',b'<< /Length '+str(len(text)).encode()+b' >>\nstream\n'+text+b'\nendstream']
 out=b'%PDF-1.4\n';offsets=[]
 for i,obj in enumerate(objects,1):offsets.append(len(out));out+=f'{i} 0 obj\n'.encode()+obj+b'\nendobj\n'
 xref=len(out);out+=b'xref\n0 6\n0000000000 65535 f \n'+b''.join(f'{n:010d} 00000 n \n'.encode() for n in offsets)+f'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF'.encode();return out
def check_orbit_post(browser):
  context = browser.new_context(viewport={'width': 1400, 'height': 980})
  page = context.new_page()
  errors = []
  page.on('pageerror', lambda error: errors.append(str(error)))
  page.goto(base + '/?source=private#home/dispatch-1')
  page.locator('.pin-Garden').click()
  expect(page.locator('.post-hint')).to_contain_text('newer')
  page.locator('.pin-Bakery').click()
  expect(page.locator('.post-hint')).to_contain_text('pending')
  page.locator('.pin-Library').click()
  expect(page.locator('.post-hint')).to_contain_text('Delivered')
  page.locator('.post-card').screenshot(path='test-results/orbit-post.png')
  page.get_by_role('link', name='Fix the delivery code').click()
  expect(page.locator('.post-outcome')).to_contain_text('Bakery')
  page.get_by_role('button', name='Highest approved version').click()
  expect(page.locator('.post-outcome')).to_contain_text('Library')
  page.get_by_label('Trace case').select_option('4')
  expect(page.locator('.post-outcome')).to_contain_text('Garden')
  page.locator('.post-comparison summary').click()
  page.get_by_label('Model reply', exact=True).fill('[]')
  page.get_by_role('button', name='Compare on map').click()
  expect(page.locator('.post-comparison [role=alert]')).to_contain_text('exactly 8')
  page.get_by_label('Model reply', exact=True).fill(json.dumps(['Library']*4+['Garden','Garden','Library','Garden']))
  page.get_by_role('button', name='Compare on map').click()
  expect(page.locator('.post-comparison')).to_contain_text('Model matched 8/8')
  page.locator('.post-comparison summary').click()
  page.get_by_role('button',name='Run code & tests').click()
  expect(page.locator('.fixture-results .fail')).to_have_count(6)
  expect(page.locator('.post-methods [aria-pressed=true]')).to_contain_text('Your code')
  page.locator('.post-lab').screenshot(path='test-results/orbit-replay.png')
  page.get_by_text('Compare with a reference',exact=False).click()
  page.get_by_role('button',name='Try reference implementation').click()
  page.get_by_role('button',name='Run code & tests').click()
  expect(page.locator('.fixture-results .pass')).to_have_count(8)
  page.get_by_label('Explain your code fix').fill('The delayed first update undid the second. Keep the highest approved version.')
  page.get_by_label('Design trade-off').fill('For earlier states I need to retain an event log.')
  page.get_by_role('button',name='Keep coding evidence').click()
  expect(page.get_by_role('status').last).to_contain_text('+6 seeds')
  page.get_by_role('button',name='Keep coding evidence').click()
  expect(page.get_by_role('status').last).to_contain_text('already claimed')
  page.get_by_role('button',name='Reset starter').click()
  expect(page.get_by_role('button',name='Keep coding evidence')).to_be_disabled()
  page.get_by_text('Preview my engineering case study').click()
  expect(page.locator('.post-score')).to_contain_text('8/8')
  with page.expect_download() as saved:
    page.get_by_role('button', name='Export engineering case').click()
  body = saved.value.path().read_text()
  assert 'event log' in body and '#home/dispatch-1' in body and '?source' not in body
  expect(page.get_by_label('Project title',exact=True)).to_have_value('')
  page.set_viewport_size({'width':390,'height':844})
  for route,selector in [('home/dispatch-1','.post-card'), ('labs/dispatch-1','.post-replay'), ('portfolio','.post-brief')]:
    page.goto(base + '/#' + route)
    expect(page.locator(selector)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),route
    page.locator(selector).screenshot(path='test-results/parcel-mobile-'+route.split('/')[0]+'.png')
  assert not errors, errors
  context.close()

with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':1440,'height':1050});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  check_orbit_post(browser)
  page.goto(base+'/#library');expect(page.get_by_label('Import textbook')).to_be_enabled()
  page.get_by_label('Import textbook').set_input_files({'name':'My SWE chapter.md','mimeType':'text/markdown','buffer':b'# Atomic requests\n\nIdempotency ensures repeated delivery applies a business operation only once.\n\n# Containers\n\nPersistence separates useful application data from the lifecycle of a replaceable container.'})
  expect(page.locator('.source-reader')).to_contain_text('Atomic requests')
  page.get_by_label('Book shelf',exact=True).fill('Work / SWE')
  page.get_by_label('My source notes',exact=True).fill('Keep the business key stable across retries.')
  page.get_by_label('Approve source card').first.check()
  expect(page.locator('.library-save-state')).to_have_text('Saved on this device')
  page.reload();page.get_by_role('button',name='My SWE chapter',exact=False).click()
  expect(page.get_by_label('My source notes',exact=True)).to_have_value('Keep the business key stable across retries.')
  expect(page.get_by_label('Approve source card').first).to_be_checked()
  with page.expect_download() as d:page.get_by_role('button',name='Export library backup',exact=True).click()
  backup=Path(d.value.path()).read_text();assert json.loads(backup)['books'][0]['shelf']=='Work / SWE';assert json.loads(backup)['books'][0]['cards'][0]['approved'] is True
  page.screenshot(path='test-results/town-private-library.png',full_page=True)
  page.get_by_label('Import textbook').set_input_files({'name':'Own textbook.pdf','mimeType':'application/pdf','buffer':pdf_fixture()})
  expect(page.locator('.source-text')).to_contain_text('Idempotency keeps',timeout=30000)
  page.goto(base+'/#campus/review');page.get_by_label('Textbook recall answer').fill('Idempotency')
  page.get_by_role('button',name='Reveal source answer').click();page.get_by_role('button',name='Good',exact=True).click()
  expect(page.get_by_role('status')).to_contain_text('FSRS review saved')
  # A fresh visitor restores private text/cards, without using any public data endpoint.
  other=browser.new_context().new_page();other.goto(base+'/#library');other.get_by_label('Restore library backup').set_input_files({'name':'library.json','mimeType':'application/json','buffer':backup.encode()})
  expect(other.get_by_role('button',name='My SWE chapter',exact=False)).to_be_visible();expect(other.locator('.library-save-state')).to_have_text('Saved on this device')
  other.reload();expect(other.get_by_role('button',name='My SWE chapter',exact=False)).to_be_visible();other.close()
  page.goto(base+'/#labs/dedupe');page.get_by_role('button',name='Run code & tests').click()
  expect(page.locator('.fixture-results .fail').first).to_be_visible(timeout=15000)
  page.get_by_label('Code editor',exact=True).fill(labs['dedupe']['solution']);page.get_by_role('button',name='Run code & tests').click()
  expect(page.locator('.fixture-results .pass')).to_have_count(3,timeout=15000)
  page.get_by_label('Explain your code fix').fill('A stable order id rejects retries while equal prices on distinct orders remain separate.')
  page.get_by_role('button',name='Keep coding evidence').click();expect(page.get_by_role('status').last).to_contain_text('+6 seeds')
  # Infinite loops terminate and cannot freeze the surrounding app.
  page.get_by_label('Code editor',exact=True).fill('function solve(){ while(true){} }');page.get_by_role('button',name='Run code & tests').click()
  expect(page.get_by_role('status').first).to_contain_text('Execution stopped',timeout=15000)
  page.get_by_label('Code editor',exact=True).fill('function solve(){ throw new Error(typeof localStorage + "/" + typeof document); }');page.get_by_role('button',name='Run code & tests').click()
  expect(page.locator('.fixture-results')).to_contain_text('undefined/undefined')
  for ident,count in [('pipeline',3),('gradient',3),('sql-revenue',2)]:
   page.get_by_label('Coding mission',exact=True).select_option(ident)
   page.get_by_label('Code editor',exact=True).fill(labs[ident]['solution']);page.get_by_role('button',name='Run code & tests').click()
   expect(page.locator('.fixture-results .pass')).to_have_count(count,timeout=90000)
  page.screenshot(path='test-results/town-code-workbench.png',full_page=True)
  page.goto(base+'/#campus/prompt');page.get_by_label('Prompt model responses').fill('[{"city":"Tokyo","name":"Mochi"},{"role":"reader"},{"city":"Singapore"}]');page.get_by_role('button',name='Evaluate responses').click();expect(page.locator('.fixture-results .pass')).to_have_count(3)
  page.goto(base+'/play/');expect(page.locator('body')).to_have_attribute('data-world','ready',timeout=30000);page.get_by_role('button',name='Step into your world').click()
  page.get_by_role('button',name='Decorate',exact=False).click()
  page.locator('[data-town-buy=apron]').click();page.get_by_label('Wear top',exact=True).select_option('apron')
  expect(page.locator('#world')).to_have_attribute('data-outfit-top','apron')
  page.locator('#upgrade-house').click();expect(page.locator('#world')).to_have_attribute('data-home-level','1')
  # Spend the remaining starter/reward seeds on a real placed object.
  page.locator('[data-town-buy=shelf]').click();page.get_by_label('Owned furniture',exact=True).select_option(label='Book cabinet · in collection')
  page.locator('[data-room-cell="0,0"]').click();page.get_by_label('Town lighting').select_option('evening')
  page.locator('#outfit-preview').click();page.wait_for_timeout(800);page.screenshot(path='test-results/town-outfit-preview.png')
  page.reload();expect(page.locator('body')).to_have_attribute('data-world','ready',timeout=30000);expect(page.locator('#world')).to_have_attribute('data-outfit-top','apron');expect(page.locator('#world')).to_have_attribute('data-home-level','1');page.get_by_role('button',name='Step into your world').click()
  page.get_by_role('button',name='Places',exact=False).click();page.locator('[data-walk=textbooks]').click()
  # This journey walks the complete route on SwiftShader, not a teleport.
  expect(page.locator('iframe.workspace-frame')).to_be_visible(timeout=75000)
  workspace=page.frame_locator('iframe.workspace-frame');expect(workspace.get_by_role('button',name='My SWE chapter',exact=False)).to_be_visible(timeout=15000)
  page.get_by_role('button',name='Close interaction').click();page.set_viewport_size({'width':390,'height':844});page.get_by_role('button',name='Decorate',exact=False).click();assert page.locator('#panel').evaluate('(e)=>e.scrollWidth<=e.clientWidth+2');page.screenshot(path='test-results/town-mobile-house.png')
  assert not errors,errors
  print('PASS: private Markdown/PDF import, source provenance, shelves, notes, FSRS, library restore, actual JS/Python/SQLite, timeout, storage isolation, prompts, clothes, house upgrade, layout, continuous walking and in-world workspace')
 finally:
  if errors:print('Browser errors:',errors)
  page.screenshot(path='test-results/town-last-state.png',full_page=True);browser.close();server.shutdown()
