from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless=True)
 p=b.new_page(viewport={'width':1280,'height':720})
 p.set_default_timeout(3000)
 p.on('pageerror',lambda e:print('ERROR',e))
 p.goto(Path('index.html').resolve().as_uri())
 def click(t):p.get_by_role('button',name=t,exact=True).first.click()
 click('Collection');click('Cinema')
 for i in [1,2]:
  p.mouse.move(2,2);p.wait_for_timeout(400);p.screenshot(path=f'docs/screenshots/midnight-{i}.jpg',quality=95)
  if i==1:click('Next reel')
 click('Final Cut');click('Back');click('Load deck');click('Save deck')
 print(p.evaluate("""()=>{
 if(data.deck.length!==30||new Set(data.deck).size!==24)throw Error('Deck')
 for(let i=0;i<24;i++){
 start(filmDeck,-1,42);m.phase='play';m.p[0].h=[filmStart+i];m.p[0].e=6
 m.p.forEach(p=>p.u=[{id:0,hp:3,ready:true}])
 play(0,0);if(!m.log.length)throw Error('play')
 }
 return cards.length
 }"""))
 b.close()
