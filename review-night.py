from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')
 p=b.new_page(viewport={'width':640,'height':360})
 p.on('pageerror',lambda e:print(str(e)))
 p.goto(Path('index.html').resolve().as_uri())
 p.set_default_timeout(2500)
 def snap(name):
  p.wait_for_timeout(180)
  p.screenshot(path='../'+name+'.jpg',quality=88)
 def click(label):p.get_by_role('button',name=label,exact=True).click()
 snap('menu')
 click('Night Shift')
 snap('map')
 click('Mall of Doom')
 snap('story')
 click('Play')
 click('Keep')
 p.reload()
 click('Night Shift')
 click('Mall of Doom')
 click('Play')
 assert p.evaluate("m.phase==='play'")
 p.evaluate("m.result=-1;m.phase='over';refresh()")
 click('Retry')
 for k in range(19):
  snap('story'+str(k))
  click('Play')
  click('Keep')
  assert p.evaluate('m.night')==k
  assert p.evaluate("""async()=>{
   const bg=document.querySelector('.night-room'), duo=document.querySelector('.night-duo')
   const deck=[...stage.children].find(a=>a.textContent.startsWith('Deck '))
   const img=new Image()
   img.src=bg.style.backgroundImage.split('"')[1]
   await img.decode()
   return bg.offsetHeight===360 && bg.offsetWidth===640 &&
    duo.offsetTop+duo.offsetHeight>=deck.offsetTop &&
    Math.abs(duo.offsetLeft+duo.offsetWidth/2-deck.offsetLeft-deck.offsetWidth/2)<10
  }""")
  snap(str(k))
  p.evaluate("m.t=4;begin();clean();m.result=1;m.phase='over';refresh()")
  if k in [4,8,13,17]:
   click('Travel')
   click({4:'Dream Tax',8:'Guilty Again',13:'Lost & Found',17:'Moon Junk'}[k])
  else:click('Continue' if k<18 else 'Ending')
 snap('end')
 click('Back')
 assert p.evaluate('run.wins.length')==19
 print('passed')
 b.close()
