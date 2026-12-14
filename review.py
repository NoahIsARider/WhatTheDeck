from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless=True)
 p=b.new_page(viewport={'width':1280,'height':720},device_scale_factor=.5)
 p.on('pageerror',lambda e:print('ERROR',e))
 p.set_default_timeout(3000)
 p.goto(Path('index.html').resolve().as_uri())
 def shot(n):
  p.wait_for_timeout(450)
  p.screenshot(path='review/'+n+'.png')
 def click(t): p.get_by_text(t,exact=False).first.click(timeout=2500)
 shot('menu')
 click('Boss Run');p.get_by_role('button',name='New game').first.click();shot('intro');click('Skip intro');shot('select')
 click('Madame');click('Start!');shot('witch');click('Keep');shot('fight')
 p.reload();click('Boss Run');click('Continue');assert p.evaluate('m.boss')==3
 p.evaluate('menu()');click('Collection');shot('book')
 p.evaluate('beginMatch(-1)');shot('duel')
 for i in range(7):
  p.evaluate('beginMatch('+str(i)+')');shot('rival'+str(i))
  click('Keep')
  p.locator('.card').nth(2).click()
  p.get_by_role('button',name='Switch',exact=True).click()
  click('Let’s go!')
  shot('mode'+str(i))
  for step in range(8):
   if p.evaluate("m.phase==='score'"):break
   p.evaluate("act(0);refresh()")
  assert p.evaluate("m.phase==='score'")
 p.evaluate("challenge(10);m.phase='game';refresh()");shot('match')
 for i in range(9,14):
  p.evaluate('challenge('+str(i)+');refresh()')
  click('Let’s go!')
  if i==9:click('Lock and reveal')
  if i==10:
   for _ in range(3):
    a,c=p.evaluate('moves(m.g.x)[0]')
    p.locator('.token').nth(a).click()
    p.locator('.token').nth(c).click()
  if i==11:
   for _ in range(3):p.get_by_role('button',name='Higher',exact=True).click()
  if i==12:
   while p.evaluate("m.phase==='game'"):p.get_by_role('button',name='Rock',exact=True).click()
  if i==13:
   for _ in range(3):click('Cash')
   p.get_by_role('button',name='Deal',exact=True).click()
  print(i,p.evaluate('m.phase'))
  click('Back to the table')
  p.evaluate('beginMatch(-1)')
 p.evaluate('files()')
 p.get_by_role('button',name='New game').first.click()
 for _ in range(6):click('Next')
 click('Pick a fight')
 for n in range(5):
  click('Start!')
  p.evaluate("m.p[1].hp=0;clean();refresh()")
  click('Claim reward')
  p.locator('.card').first.click()
  if n==1:click('Skip')
 click('Credits')
 print('Campaign, saves and five challenge UIs passed')
 b.close()



