// Cold War • stable card and boss IDs keep the base-game saves compatible.
const coldOrder=[10,7,8,9]
const coldRooms=['broadcast','arctic','rental','vault']
const coldProfiles=[
 ['Otto Weiss','Dead Air FM','A fugitive Nazi propagandist has been broadcasting orders since 1945. His last listener is a machine. Steal the master tape before it learns to talk back.','You can’t change the station. I own the dial.'],
 ['Col. Volkov','Station Polar','A Soviet Army colonel recorded tomorrow’s news on a stolen tape. According to the forecast, you lose. Rabbit wants a second opinion.','I heard your surrender last Thursday.'],
 ['Mr. Tracking','Midnight Video','The tape came from this shop. So did the thing behind the counter. Every returned cassette feeds it another ending. Make this the last one.','Be kind. Rewind. Or I’ll do it for you.'],
 ['Capt. Riegel','The Black Vault','1986. A radio in the beer cooler starts calling Dog by name. A trail of dead stations leads to a Nazi remnant bunker. Its swaggering guard captain swallowed the spare key.','Eyes up here, champ. The keys are mine.']
]
const coldCards=[
 ['Dead Air',1,'Mute the next switch this round.'],
 ['Tape Splice',2,'Draw two. Burn your oldest card.'],
 ['Dial Tone',3,'Tune three stations. Best signal hits for 5.'],
 ['Pillow Talk',2,'Heal 2. With a partner in play, heal 5.'],
 ['Hot Line',2,'Hit their front for 4 or their hero for 2.'],
 ['Cold Front',2,'Stun their front. Draw one.'],
 ['Double Agent',3,'Copy their front. No space or target? Draw two.'],
 ['Radar Love',2,'Track three blips. Most locks hits for 4.'],
 ['Night Pass',1,'Two adults, one key. Heal your front 3 or draw.'],
 ['Ice Breaker',2,'Hit their front for 3, or 6 if stunned. Else draw.'],
 ['Boombox',2,'All your units gain 1 ATK. Draw one.'],
 ['Pop Rocks',1,'Gain 2 energy. Lose 1 HP.'],
 ['Video Date',3,'Read the room on three dates. Winner hits for 5.'],
 ['Rewind',2,'Recover your last discarded unit or draw one.'],
 ['After Hours',2,'Lights out. Heal 3 and draw one.'],
 ['Lockdown',2,'Rival loses 1 energy next turn. Hit them for 1.'],
 ['Flex Check',1,'Front gains 2 ATK. Alone? Draw one.'],
 ['Key Party',3,'Find the keys. Most locks opened hits for 5.'],
 ['Black Glove',2,'Call a 3/3 bouncer. Full? Heal 3.'],
 ['Last Call',2,'Hit all units for 2. Draw one.']
]
for(const [i,[name,cost,effect]] of coldCards.entries()){
 const stakes=i%5===2?(i===7?4:5):0
 cards.push({name,cost,effect,atk:0,hp:0,theme:7+Math.floor(i/5),cold:true,stakes,type:stakes?'Reality':'Actions'})
}
function coldInstall(){
 if(names.length>7)return
 for(const [name,,,line] of coldProfiles){names.push(name);lines.push(line);rooms.push(12)}
}
if(typeof names!=='undefined')coldInstall()
function coldSpread(b){return Array.from({length:5},(_,i)=>118+(b-7)*5+i)}
function coldDeck(b){
 const cast=[[59,49,31,27,42,52,3,4],[50,22,54,0,1,33,53,21],[34,56,28,3,59,52,1,55],[22,33,50,21,0,54,3,52]][b-7]
 const hand=coldSpread(b)
 return [...cast,...cast,...hand,...hand,5,6,8,[11,15,95,12][b-7]]
}
function coldAction(id,p,q){
 const f=p.u[0],r=q.u[0]
 switch(id){
 case 118:p.block=true;break
 case 119:draw(p);draw(p);if(p.h.length)p.bin.push(p.h.shift());break
 case 121:hit(p,p.u.length?-5:-2);break
 case 122:hit(r||q,r?4:2);break
 case 123:if(r)r.stun=true;draw(p);break
 case 124:if(r&&p.u.length<3)p.u.push({id:r.id,hp:r.hp,atk:r.atk??cards[r.id].atk,token:true,ready:false});else{draw(p);draw(p)}break
 case 126:if(f)hit(f,-3);else draw(p);break
 case 127:if(r)hit(r,r.stun?6:3);else draw(p);break
 case 128:for(const u of p.u)u.atk=(u.atk??cards[u.id].atk)+1;draw(p);break
 case 129:p.e=Math.min(6,p.e+2);hit(p,1);break
 case 131:{
 const i=p.bin.findLastIndex(n=>cards[n].atk)
 if(i<0)draw(p);else p.h.push(p.bin.splice(i,1)[0])
 break}
 case 132:hit(p,-3);draw(p);break
 case 133:q.tax=(q.tax||0)+1;hit(q,1);break
 case 134:if(f)f.atk=(f.atk??cards[f.id].atk)+2;else draw(p);break
 case 136:if(p.u.length<3)p.u.push({id:22,atk:3,hp:3,ready:false,token:true});else hit(p,-3);break
 case 137:for(const u of [...p.u,...q.u])hit(u,2);draw(p);break
 }
}
// Each choice and the rival's prediction are fixed before the player acts.
function coldEnter(g){
 const dates=mix([
 ['Ray, 38','“One more dance? I’m not ready to go home.”','Take his hand','Call a cab','Check your watch',27],
 ['Bill, 42','“Fancy coming up? I like to take things slow.”','Ask about a kiss','Plan a wedding','Phone his boss',50],
 ['Lou, 35','“I want you to stay tonight. Do you?”','Yes. Lights out.','Order a taxi','Read the news',55],
 ['Gene, 41','“No kiss tonight. Breakfast tomorrow?”','Pancakes at nine','Ask for a kiss','Skip town',33],
 ['Sam, 36','“A night in. Just us. No cameras.”','Stop the tape','Go live','Invite the crew',28]
 ])
 g.rounds=Array.from({length:3},(_,n)=>{
 let title,prompt,right,wrong,art=g.id
 if(g.id===120){
 const base=880+rand(120),offset=(1+rand(8))*(rand(2)?1:-1)
 const fm=x=>(x/10).toFixed(1)+' FM'
 title='Tune the receiver'
 prompt=fm(base)+'  '+(offset>0?'+ ':'− ')+(Math.abs(offset)/10).toFixed(1)+' MHz'
 right=fm(base+offset);wrong=[fm(base-offset),fm(base+offset+3)]
 }else if(g.id===125){
 const compass=['N','NE','E','SE','S','SW','W','NW'],x=rand(8),d=rand(2)?1:-1
 title='Predict the next bearing'
 prompt=[0,1,2].map(j=>compass[(x+j*d+8)%8]).join('   →   ')+'   →   ?'
 right=compass[(x+3*d+8)%8];wrong=[compass[(x+4*d+8)%8],compass[x]]
 }else if(g.id===130){
 let a,b;[title,prompt,right,a,b,art]=dates[n];wrong=[a,b]
 }else{
 let key=Array.from({length:4},()=>rand(2))
 const bits=key.map(x=>1-x),flip=j=>bits.map((x,i)=>i===j?1-x:x).join('')
 title='Flip each pin     0 ↔ 1'
 prompt=key.join('')
 right=bits.join('');wrong=[flip(rand(2)),flip(2+rand(2))]
 }
 const options=mix([right,...wrong]),answer=options.indexOf(right)
 return {title,prompt,options,answer,art,cpu:rand(3)?answer:(answer+1+rand(2))%3}
 })
}
function coldStep(g,i){
 const r=g.rounds[g.n]
 g.a+=Number(i===r.answer);g.b+=Number(r.cpu===r.answer)
 g.msg=(i===r.answer?'Hit! ':'Miss! ')+r.options[r.answer]+' / Rival '+(r.cpu===r.answer?'hit':'missed')
 return ++g.n===3
}
function coldRender(g,go){
 const r=g.rounds[g.n]
 if(g.id!==130){
 sprite('card'+r.art,127,132,104,104).style.transform='rotate(-5deg)'
 paper(121,251,125,32,'Round '+(g.n+1)+' / 3',14)
 paper(249,121,273,36,r.title,14)
 if(g.id===135){
 for(let j=0;j<4;j++)box(296+46*j,162,34,33,'tag '+(r.prompt[j]==='1'?'gold':'pink'),r.prompt[j]).style.fontSize='22px'
 }else box(254,160,257,40,'tag ink',r.prompt).style.font='bold 17px monospace'
 r.options.forEach((v,i)=>{
 const a=plank(250+i*94,221+(g.id===125&&i!==1?24:0),91,44,v,()=>go(i),i===1)
 a.style.cssText+=';transform:rotate('+(i-1)*4+'deg);font:bold '+(g.id===125?21:13)+'px monospace'
 })
 return
 }
 sprite('card'+r.art,139,144,129,129).style.transform='rotate(-5deg)'
 paper(268,122,245,37,r.title,14)
 box(276,162,235,45,'hint',r.prompt).style.fontSize='12px'
 r.options.forEach((t,i)=>{
 const a=plank(284,211+i*34,218,31,t,()=>go(i),i===0)
 a.style.cssText+=';transform:rotate(-1deg);font:bold 13px "Comic Sans MS",sans-serif'
 })
}
function coldButton(){
 const a=btn(430,135,193,66,'',coldHub,'plank','Cold War DLC')
 a.style.cssText+=';'+paint('cwLogo')
}
function coldHub(){
 run=data.cold??={cold:true,deck:data.deck.slice(),wins:[],match:null}
 const next=coldOrder[run.wins.length]
 if(run.match){m=run.match;refresh();return}
 coldPage(next??9)
}
function coldPage(b){
 reset(()=>coldPage(b),5);stage.replaceChildren()
 const k=b-7,[name,place,plot]=coldProfiles[k]
 sprite(coldRooms[k],0,0,640,360)
 sprite('cwLogo',14,7,217,72)
 const width=b===10?308:259
 sprite('boss'+b,630-width,26,width,255,'actor')
 box(20,84,290,115,'panel','<div class=title>'+place+'</div>'+plot)
 paper(341,260,260,40,name,20)
 coldOrder.forEach((id,i)=>{
 let ok=i<=run.wins.length
 const a=btn(23+i*74,212,64,66,'<span style="'+paint('boss'+id)+'"></span><b>'+(run.wins.includes(id)?'Cleared':ok?'On air':'Locked')+'</b>',()=>coldPage(id),'face '+(id===b?'on':''),names[id])
 a.disabled=!ok
 })
 plank(17,311,95,30,'Back',menu)
 plank(129,310,152,33,'DLC cards',()=>library(false,()=>coldPage(b),'Cold War'))
 plank(435,306,173,44,'Start!',()=>{run.deck=data.deck.slice();beginMatch(b)},true)
 if(run.wins.length===4)plank(296,310,118,33,'Ending',coldEnding)
}
function coldResult(){
 const won=m.result===1
 reset(coldResult,5);stage.replaceChildren()
 sprite(coldRooms[m.boss-7],0,0,640,360)
 shade()
 sprite('boss'+m.boss,356,40,260,250,'actor')
 sprite(won?'headYouwin':m.result?'headYoulose':'headDraw',47,22,225,78)
 const msg=['The tape hisses. A man in a snowstorm asks for two tickets to tomorrow.','The coordinates point to a video store. It closed in 1983. The late fees are still accruing.','The screen goes dark. Something inside the cassette is still knocking.','Dog picks up the keys. “Nice arms.” Rabbit checks the lock. “Terrible politics.”']
 paper(369,273,231,39,coldProfiles[m.boss-7][1],17)
 box(26,105,311,132,'panel','<div class=title>'+names[m.boss]+'</div>'+(won?msg[m.boss-7]:'The signal loops back to the beginning. Try a different hand.') )
 box(57,206,244,21,'tag ink small',m.p.map(p=>p.hp+' HP').join(' / '))
 plank(40,247,137,36,'Rematch',()=>beginMatch(m.boss))
 plank(189,247,135,36,won?'Continue':'Stations',()=>{
 if(won&&coldOrder[run.wins.length]===m.boss)run.wins.push(m.boss)
 run.match=null;save()
 if(won&&m.boss===9)coldEnding();else coldHub()
 },true)
 plank(43,304,131,29,'Main menu',menu)
}
function coldEnding(){
 reset(coldEnding,5);stage.replaceChildren()
 sprite('rental',0,0,640,360);sprite('duo',-14,155,245,210)
 sprite('cwLogo',175,16,282,94)
 box(203,120,400,128,'panel','<div class=title>Be kind. Never rewind.</div><p>Rabbit tapes over the broadcast with six hours of weather. Dog takes the handsome clerk out for pancakes. By morning the world is still broken, but the radio finally plays music.</p><p>All four stations are open for replay.</p>')
 plank(259,279,133,33,'Stations',coldHub,true);plank(411,279,132,33,'Main menu',menu)
}

