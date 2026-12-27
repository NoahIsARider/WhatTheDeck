// Night Shift. Each stop keeps its own checkpoint after the final encounter.
const nightStops=['Mall of Doom','Dream Tax','Guilty Again','Lost & Found','Moon Junk']
const nightFirst=[0,5,9,14,18,19]
const nightCast=[
 ['Burger Rex',4,4,'A free bite of burger. The receipt says we bought Tuesday.'],
 ['Plastic King',3,1,'The toy king winds up a little plastic sun. It rises on command.'],
 ['Miss Forever',2,3,'She married Tuesday. She wants it back by the weekend.'],
 ['Pop Prophet',1,2,'The security tape shows us asleep through the entire purchase.'],
 ['Protein Duke',0,0,'“You ate it in a dream. Still counts.” He stamps the receipt with his fist.'],
 ['The Auditor',5,4,'Seven nights of back taxes. We have three coins and a bottle cap.'],
 ['Bill Wizard',6,2,'He unfolds the invoice. It runs all the way up to the moon.'],
 ['The Ex',8,3,'“Remember me?” Rabbit does. The dog remembers her perfume on the receipt.'],
 ['Max Deduct',7,1,'His calculator has one key. GUILTY. The police are already downstairs.'],
 ['Black Veil',11,3,'She saw two animals steal a day. One had a very expensive suit.'],
 ['Flashbulb',12,2,'In the negative, the dog has cufflinks. Our dog barely owns pants.'],
 ['Chief Brass',10,1,'“Bring me the real thieves and I might lose your file.”'],
 ['Mr. Fetch',13,4,'Our double sold Tuesday to pay for a second Monday.'],
 ['Ghostwriter',14,6,'The other rabbit types our confession. The carbon copy is a luggage claim.'],
 ['Last Will',15,5,'The moon stores missing days here. Tuesday left us a broken watch.'],
 ['Ad Break',16,4,'“Call now and get a second Monday FREE!” We cut the phone line.'],
 ['Lost Coach',17,0,'We find his name on his whistle. He remembers loading a day onto belt nine.'],
 ['Final Episode',18,2,'The tape shows Tuesday stuck in the moon’s eye. We ride the belt upstairs.'],
 ['Dr. Eclipse',19,6,'“One more extraction and the week is mine.” Dog hands Rabbit the tweezers.']
]
const nightRooms=[0,0,0,0,1,2,2,2,3,4,4,4,4,5,6,6,6,6,7]
const nightRules=['Free sample • Both draw a card','Heavy lift • Rival gains 2 HP','Sleep debt • Lose 1 energy','Audit • Pay 2 HP','Evidence • Rival draws a card','Verdict • Rival gains 1 attack per unit','Baggage • Recover your last discard','Low gravity • Both sides lose 1 unit HP']
function nightRule(){
 const [p,q]=m.p
 switch(nightRooms[m.night]){
 case 0:draw(p);draw(q);break
 case 1:hit(q,-2);break
 case 2:p.e=Math.max(1,p.e-1);break
 case 3:hit(p,2);break
 case 4:draw(q);break
 case 5:q.u.forEach(u=>u.atk=(u.atk??cards[u.id].atk)+1);break
 case 6:if(p.bin.length&&p.h.length<8)p.h.push(p.bin.pop());break
 case 7:for(const u of [...p.u,...q.u])hit(u,1)
 }
 m.note=nightRules[nightRooms[m.night]]
}
function nightPaint(a,file,i=0,c=1,r=1){
 Object.assign(a.style,{backgroundImage:'url(assets/night-'+file+'.png)',backgroundRepeat:'no-repeat',backgroundSize:c*100+'% '+r*100+'%',backgroundPosition:(i%c)*100/Math.max(1,c-1)+'% '+Math.floor(i/c)*100/Math.max(1,r-1)+'%'})
 return a
}
function nightSign(i,x,y,w,fn){
 return nightPaint(btn(x,y,w,w/4,'',fn,'ns',nightStops[i]||['Back','Play','Night Shift'][i-5]),'buttons',i,2,4)
}
function nightButton(){nightSign(7,449,83,156,nightMap)}
function nightMap(){
 run=data.night??={night:true,wins:[],match:null}
 reset(nightMap);stage.replaceChildren()
 nightPaint(box(0,0,640,360),'map')
 nightSign(5,6,5,80,menu)
 const n=run.wins.length
 const activeStop=nightFirst.findIndex(k=>k>n)-1
 ;[[112,292],[160,143],[316,234],[483,119],[526,291]].forEach(([x,y],i)=>{
 const a=nightSign(i,x-61,y,122,()=>nightStory(nightFirst[i+1]<=n?nightFirst[i]:n))
 a.disabled=n<nightFirst[i]
 if(i===activeStop)a.style.filter='drop-shadow(0 0 5px #ff4789) brightness(1.18)'
 if(n>=nightFirst[i+1])box(x+43,y-6,18,18,'tag gold','✓').style.pointerEvents='none'
 })
 const footer=box(150,333,340,20,'tag ink small',n===19?'Tuesday restored • Revisit any stop':'Night Shift  /  '+n+' of 19  /  '+(run.match?'Resume • ':'Next • ')+nightCast[n][0])
 footer.style.pointerEvents='none'
 if(n===19)plank(251,7,138,30,'Read ending',nightEnding)
}
function nightFigure(k,x,y,size){
 const i=nightCast[k][1]
 const faceLeft=k===8
 const a=nightPaint(box(x,y,size,size,'art'),'cast'+Math.floor(i/10),i%10,5,2)
 if(faceLeft)a.style.transform='scaleX(-1)'
 if(i>=10){
  const edges=i>=15?[0,382,755,1133,1484,1983]:[0,398,759,1165,1548,1983],left=edges[i%5],width=edges[i%5+1]-left
  a.style.backgroundSize=198300/width+'% 200%'
  a.style.backgroundPosition=100*left/(1983-width)+(i>=15?'% 100%':'% 0%')
 }
 a.style.filter='drop-shadow(2px 2px 0 #160c1d)'
 return a
}
function nightScene(k){
 stage.replaceChildren()
 const room=nightRooms[k]
 nightPaint(box(0,0,640,360,'night-room'),'full'+Math.floor(room/4),room%4,2,2)
}
function nightStory(k){
 reset(()=>nightStory(k));nightScene(k);shade()
 const [name,,,line]=nightCast[k],i=nightFirst.findIndex(j=>j>k)-1
 nightFigure(k,350,43,278)
 box(345,299,285,58,'ink title',name).style.paddingTop='9px'
 box(19,39,316,48,'title',nightStops[i])
 const title=[4,8,13,18].includes(k)?'BOSS':'DUEL'
 const copy=box(25,87,304,149,'caption','<span class=pnum>'+title+' • '+(k-nightFirst[i]+1)+' / '+(nightFirst[i+1]-nightFirst[i])+'</span>'+line+'<p>Every other round from round 3<br>'+nightRules[nightRooms[k]]+'</p>')
 copy.style.fontSize='14px'
 nightSign(5,36,261,102,nightMap)
 if(k<run.wins.length)plank(157,258,158,32,k+1<run.wins.length?'Next scene':'Map',()=>k+1<run.wins.length?nightStory(k+1):nightMap)
 else{
 nightSign(6,164,252,150,()=>{
 if(run.match)m=run.match
 else{
 start(data.deck,nightCast[k][2],Date.now()>>>0)
 m.night=k
 m.p[1].hp=[4,8,13,18].includes(k)?36:24
 }
 refresh()
 })
 if(run.match)box(169,294,140,20,'hint','Resume saved duel')
 }
}
function nightArena(){
 reset(battle);nightScene(m.night)
 nightFigure(m.night,449,1,163)
 const i=nightRooms[m.night]
 nightPaint(box(-62,[21,24,54,56,63,66,76,75][i]+13,764,270,'art'),'tables',i,2,4)
 sprite('duo',-13,180,121,109,'actor night-duo')
}
function nightResult(){
 const k=m.night,won=m.result===1
 if(won&&run.wins.length===k)run.wins.push(k)
 run.match=null;save()
 nightScene(k);shade()
 panel(won?'Case updated':m.result?'Try again':'Draw',won?nightCast[k][0]+' defeated.<br>'+(k===18?'The moon blinks.':'Next • '+nightCast[k+1][0]):'Your checkpoint is safe.',84,184)
 nightSign(5,186,205,108,nightMap)
 const travel=won&&k!==18&&nightFirst.includes(k+1)
 plank(328,203,128,31,travel?'Travel':won?k===18?'Ending':'Continue':'Retry',()=>travel?nightMap():won&&k===18?nightEnding():nightStory(won?k+1:k),true)
}
function nightEnding(){
 reset(nightEnding);nightScene(18)
 sprite('travelers',31,154,229,171)
 box(265,46,343,205,'caption','<span class=pnum>TUESDAY • 00:01</span>The moon spits out a greasy slip of paper. For the first time in years the sun comes up on time.<p>“So what do we do with a whole extra day?”</p><p>Rabbit turns over the receipt. On the back, in tiny print: FREE REFILLS.</p>They head back to the mall.').style.fontSize='14px'
 nightSign(5,365,269,130,nightMap)
}
