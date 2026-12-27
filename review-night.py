from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe')
 p=b.new_page(viewport={'width':640,'height':360},device_scale_factor=2)
 p.on('pageerror',lambda e:print(str(e)))
 p.goto(Path('index.html').resolve().as_uri())
 p.set_default_timeout(2500)
 def snap(name):
  p.wait_for_timeout(180)
  p.screenshot(path='../'+name+'.jpg',quality=88)
 def click(label):p.get_by_role('button',name=label,exact=True).click()
 snap('menu')
 p.evaluate("library(false)")
 click('Night Shift')
 for page in range(3):
  snap('cards'+str(page))
  if page<2:click('Next')
 p.evaluate('menu()')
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
  assert p.evaluate("m.p[0].h.every((id,j)=>cards[id].nightCard===5*(nightFirst.findIndex(n=>n>m.night)-1)+j)")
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
 p.evaluate("""()=>{
  for(let i=0;i<25;i++){
   start(starter,-1,101)
   const [p,q]=m.p
   p.h=[nightStart+i];p.hp=20;p.e=6;p.bin=[1]
   p.u=[{id:1,hp:2}];q.u=[{id:2,hp:6}]
   m.phase='play'
   play(0)
   const checks=[p.hp===21&&p.h.length===1,p.u[0].atk===7&&p.u[0].hp===4,
    p.h.length===2&&p.e===4,q.u[0]?.stun,q.hp===26&&p.block,
    p.block&&p.hp===19,p.tax===2&&p.e===6,q.u[0]?.hp===4&&q.u[0].atk===4,
    p.hp===22&&q.hp===28,q.hp===26,p.u[0].hp===4,q.u[0]?.atk===1,
    q.markedUntil===1&&p.h.length===1,p.h[0]===1,q.u[0]?.hp===3,
    p.block&&p.h.length===1,cards[p.h[0]]?.type==='Reality',p.u[1]?.ready,
    p.u[0].hp===4&&p.u[0].atk===6,p.u[0].ready&&p.hp===24,!q.u.length,
    p.u[0].hp===4&&p.u[0].atk===2,q.u[0]?.stun&&q.hp===29,
    p.h.length===3&&p.e===4,q.u[0]?.hp===3&&q.hp===26]
   if(!checks[i]||m.log.length!==1)throw Error('Card '+i)
  }
 }""")
 print('passed')
 b.close()
