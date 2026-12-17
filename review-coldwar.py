from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless=True)
 p=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
 p.set_default_timeout(2800)
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.on('requestfailed',lambda req:errors.append(req.url))
 p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').resolve().as_uri())
 def click(label):
  p.get_by_role('button',name=label,exact=True).first.click()
 def shot(name):
  p.mouse.move(10,704)
  p.wait_for_timeout(260)
  p.screenshot(path='docs/screenshots/coldwar-'+str(name)+'.jpg',quality=94)
  p.screenshot(path='review/cw-'+str(name)+'.png')
 shot('main')
 click('Cold War DLC')
 shot('hub')
 click('DLC cards')
 shot('book')
 click('Back')
 for b in [10,7,8,9]:
  click('Start!')
  assert p.evaluate('m.boss')==b
  shot(b)
  click('Keep')
  shot('table'+str(b))
  p.locator('.card').nth(2).click()
  click('Switch')
  click('Let’s go!')
  shot('game'+str(b))
  for n in range(3):
   r=p.evaluate('m.g.rounds[m.g.n]')
   click(r['options'][r['answer']])
   if n==0:
    p.reload()
    click('Cold War DLC')
    assert p.evaluate('m.g.n')==1
  click('Back to the table')
  p.evaluate("m.p[1].hp=0;clean();refresh()")
  shot('result'+str(b))
  click('Continue')
 shot('end')
 click('Main menu')
 click('Cold War DLC')
 assert p.evaluate('run.wins.join()')=='10,7,8,9'
 assert not errors,errors
 print('All four chapters + challenge UI, reload, victory routing and replay passed')
 browser.close()


