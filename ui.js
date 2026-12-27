const stage=document.querySelector('main')
const names=['El Campeón','The Warden','Dr. Ozymandus','Madame Agatha','The Executive','The Experiment','The Prophet'],rooms=[4,7,6,10,7,6,8]
const intro=[
"Nobody remembers when the world broke. Maybe it was a Tuesday. Maybe it came that way.",
"The sun stopped rising on time. The moon grew an eye. Abandoned TVs kept airing shows that no longer existed. And the laws of physics that once ran the universe? Just a deck of cards scattered through the rubble.",
"Witches, lunatics, wrestlers, evil scientists and a handful of spectacularly vain musclemen carved up this strange new world. Each wrote his or her own ridiculous rules and declared themselves the Great Something or Other.",
"As for our heroes, a dog who takes nothing seriously and a rabbit who’s sick of absolutely everything, they’ve got no lofty ideals. They’re certainly not out to save anybody.",
"With a battered deck of cards, a few cheap beers and what little patience they had left, they set off on a road trip to nowhere in particular.",
"Out here, a duel can turn into a date, a war can come down to a single die roll, and the fate of the universe might just depend on who’s better at match-three.",
"After all, when nothing means anything anymore, the most ridiculous thing you can do is play by the rules."]
function loadProgress(){
 try{
 let d=JSON.parse(localStorage.wtd3||'null')
 if(d&&Array.isArray(d.deck)&&d.deck.length===30&&d.deck.every(id=>Number.isInteger(id)&&cards[id])&&Array.isArray(d.slots)&&d.slots.length===3)return d
 }catch{try{localStorage.wtd3Backup=localStorage.wtd3}catch{}}
}
let data=loadProgress()||{deck:starter.slice(),slots:[null,null,null],music:15,sfx:35,voice:0,font:1,key:'e'},slot=0,run,scene,sel=-1,unit=-1,boss=1,page=0,filter='All',edit=false,draft,previous,idx=0,timer,ac,loop
function save(){try{localStorage.wtd3=JSON.stringify(data)}catch{if(!data.warned){alert('Storage unavailable. This game will only last until the tab closes.');data.warned=true}}}
function resize(){stage.style.setProperty('--s',Math.min(innerWidth/640,innerHeight/360))}
onresize=resize;resize()
function tone(f,d=.07,music=false){
 if(!window.AudioContext)return
 ac??=new AudioContext();let o=ac.createOscillator(),g=ac.createGain();o.type=music?'triangle':'square';o.frequency.value=f;g.gain.value=(music?data.music:data.sfx)*.0008;g.gain.exponentialRampToValueAtTime(.00001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)
 if(!loop){let i=0;loop=setInterval(()=>tone([110,165,220,196,147,165,98,123][i++%8],.38,true),410)}
}
function bark(t){if(data.voice&&window.speechSynthesis){let s=new SpeechSynthesisUtterance(t);s.lang='en-US';s.volume=data.voice/100;s.pitch=.7;speechSynthesis.speak(s)}}
function el(tag,x,y,w,h,cls='',html=''){
 let a=document.createElement(tag);a.className=cls;a.innerHTML=html
 Object.assign(a.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});stage.append(a);return a
}
function box(...args){return el('div',...args)}
function btn(x,y,w,h,t,fn,c='',label=t){
 let b=el('button',x,y,w,h,c,t);b.setAttribute('aria-label',label);b.onclick=()=>{tone(165);fn()};return b
}
function hot(x,y,w,h,t,fn){return btn(x,y,w,h,'',fn,'hot',t)}
function reset(fn,r=9){
 clearTimeout(timer);scene=fn;stage.replaceChildren();stage.className=data.still?'still':'';stage.style.setProperty('--font',data.font)
 if(r===9){sprite('sky',0,0,640,360);sprite('travelers',207,148,157,115,'actor');sprite('tv',464,220,132,105);sprite('logo',17,-10,262,158)}
 else if(r===5){sprite('rooms0',0,0,640,360);shade();sprite('logo',1,1,111,79);sprite('duo',-8,258,143,117).style.cssText+=';z-index:40'}
 else arena(r)
}
function shade(){box(0,0,640,360,'shade')}
// Hand-made caption strip: torn paper with ink type, used by the challenge
// screens so nothing there is a rectangular UI box.
function paper(x,y,w,h,text,size=11){
 const a=sprite('scrap',x,y,w,h)
 const t=box(x+8,y+2,w-16,h-4,'crt',text)
 t.style.cssText+=';color:#251422;font:italic '+size+'px Impact;line-height:1.15'
 return t
}
function pageframe(){box(0,0,640,360,'pageframe')}
function panel(title,txt='',y=68,h=224,w=370){
 stage.querySelectorAll('button').forEach(b=>b.inert=true);shade()
 const x=(640-w)/2,key='head'+String(title).replace(/[^A-Za-z]/g,'')
 if(atlas[key]){
  box(x,y,w,h,'panel','').setAttribute('aria-label',title)
  const hh=40,hw=Math.round(hh*atlas[key][3]/atlas[key][4])
  spriteFit(key,x+(w-hw)/2,y+10,hw,hh,'','contain')
  box(x+12,y+16+hh,w-24,h-26-hh,'',
   '<div style="font-size:calc(11px * var(--font));line-height:1.45;text-align:center">'+txt+'</div>')
 } else box(x,y,w,h,'panel','<div class=title>'+title+'</div>'+txt)
}

function menu(){
 reset(menu)
 if(typeof nightButton==='function')nightButton()
 ;[['Play',()=>beginMatch(-1)],['Boss Run',files],['Collection',()=>library(false)],['Options',()=>options(menu)],['Exit',quit]].forEach(([t,f],i)=>plank(i?40:31,[145,188,221,254,287][i],i?116:129,i?32:41,['▶  ','♛  ','♦  ','⚙  ','➜  '][i]+t,f,!i))
 if(typeof coldHub==='function')coldButton()
 if(data.quick)plank(164,150,76,25,'Resume',()=>{run=null;m=data.quick;refresh()},true)
}
function quit(){reset(quit);panel('Off the air','<p>Progress saved. You can close this tab.</p>',110,135);plank(265,192,110,30,'Tune back in',menu)}
function options(back){
 reset(()=>options(back));panel('Options','',28,306)
 let p=box(186,72,268,161,'')
 for(let k of ['music','sfx','voice','font']){
 let l=document.createElement('label');l.innerText=({music:'Music',sfx:'Effects',voice:'Voice',font:'Text size'})[k];let a=document.createElement('input');a.type='range';a.min=k==='font'?100:0;a.max=k==='font'?125:100;a.value=k==='font'?data.font*100:data[k];a.oninput=()=>{data[k]=+a.value/(k==='font'?100:1);save();stage.style.setProperty('--font',data.font)};l.append(a);p.append(l)}
 btn(198,205,244,23,'Reduced motion / '+(data.still?'On':'Off'),()=>{data.still=!data.still;save();options(back)})
 btn(198,235,244,23,'End turn key / '+data.key,()=>{let k=prompt('Choose a single letter.',data.key);if(/^[a-z]$/i.test(k||''))data.key=k.toLowerCase();save();options(back)})
 plank(198,278,115,28,'How to play',()=>help(()=>options(back)));plank(327,278,115,28,'Back',back,true)
}
function help(back){
 reset(()=>help(back),0);panel('House rules',"<p>Start with 30 HP. Spend energy to play cards. You get one more energy each round, up to six.</p><p>Click a unit with a star, then an enemy. Clear their table before hitting their heart. Units fight back. Rush units can attack immediately.</p><p>Reality cards end your turn. Both decks survive the switch. Empty draws hurt more each time. After 30 rounds, high HP wins.</p><p>Tab to move, Enter to choose, Esc to pause.</p>",26,310,420)
 plank(267,293,106,28,'Got it',back,true)
}
function files(){
 reset(files);panel('Boss Run','<p>Choose a save file</p>',44,272)
 data.slots.forEach((s,i)=>{
 btn(173,116+i*43,238,32,(i+1)+' / '+(!s?'New game':s.done?s.done:'Continue  ·  Fight '+(s.wins.length+1)+' / 5'),()=>{
 slot=i;run=s;if(!s){run=data.slots[i]={deck:data.deck.slice(),wins:[],intro:0};save()}
 if(run.done)return files()
 if(run.trim)return removeOne();if(run.intro<intro.length)return story()
 if(run.reward)return reward()
 if(run.match){m=run.match;return refresh()}
 boss=available()[0];select()
 },s?.done?'ink':'gold')
 if(s)btn(418,116+i*43,48,32,'Erase',()=>{if(confirm('Erase file '+(i+1)+'?')){data.slots[i]=null;save();files()}},'pink small')
 })
 plank(267,259,106,29,'Back',menu)
}
const storyPanel=[1,5,2,3,6,4,7]
function story(){
 reset(story);let i=run.intro
 // Comic page: the art runs the full frame and the caption is a torn paper
 // scrap pinned into the corner, the way a printed panel carries its text.
 // Keep the page's own purple. Only a couple of pages lean red, the rest stay
 // where the art put them, so the run does not swing between unrelated hues.
 const page=sprite('story'+storyPanel[i],0,0,640,360)
 page.style.filter=['saturate(1.04)','sepia(.16) hue-rotate(-24deg) saturate(1.1)','hue-rotate(-3deg) saturate(1.03)',
  'saturate(1.02)','sepia(.14) hue-rotate(-18deg) saturate(1.06)','hue-rotate(4deg) saturate(1.03)',
  'saturate(1.05)'][i]
 pageframe()
 // paper strip sized to its own text, pinned just inside the bottom edge
 const tw=Math.min(452,168+intro[i].length*3.2)
 const lines=Math.ceil(intro[i].length/((tw-52)/5.35)),th=44+lines*15
 const cap=box(18+i%2*7,340-th,tw,th,'caption',
  '<span class=pnum>Page '+(i+1)+' of 7</span><p>'+intro[i]+'</p>')
 cap.style.cssText+=';width:'+tw+'px;height:'+th+'px;transform:rotate('+(i%2?-1.6:1.1)+'deg)'
   +';background-image:url(assets/caption-plate.png);background-size:100% 100%;background-repeat:no-repeat;background-color:transparent;clip-path:none;border:0;box-shadow:none;padding-left:30px;padding-right:26px;padding-top:16px'
 function next(n){run.intro=n;save();if(n<7)story();else{boss=1;select()}}
 plank(486,252,136,26,'Skip intro',()=>next(7))
 if(i)plank(492,288,124,25,'Back',()=>next(i-1))
 i===6?plank(486,322,140,26,'Pick a fight',()=>next(i+1),true):plank(492,322,124,26,'Next',()=>next(i+1),true)
}
function available(){return run.wins.length===4?[6]:[0,1,2,3,4,5].filter(i=>!run.wins.includes(i))}
const lines=['The only thing scripted here is your funeral.','Good boy. Let’s see if you can handle a real game.','A new formula. Care to be my next subject?','Oh, darling. You really thought you could beat me at cards?','Your lunch break has been acquired.','I was supposed to be decaf.','Each round cycles through Math, Inflation and Budget Cuts.']
function select(){
 reset(select,5)
 box(120,60,312,239,'poster')
 plank(132,10,236,51,'Boss Select',()=>cycle(1)).style.fontSize='30px'
 ;[['Play',()=>beginMatch(-1)],['Boss Select',()=>cycle(1)],['Collection',()=>library(false,select)],['Options',()=>options(select)],['Exit',files]].forEach(([t,f],i)=>plank(5,79+i*23,i===1?106:92,24,t,f,i===1).style.fontSize='12px')
 for(let i=0;i<6;i++){
 let x=130+i%3*101,y=70+Math.floor(i/3)*113
 let a=btn(x,y,90,100,'<span style="'+paint('boss'+i)+'"></span><b>'+names[i]+'</b>',()=>{boss=i;select()},'face '+(i===boss?'on':''),names[i])
 if(run.wins.includes(i))sprite('check',x+62,y+3,23,23,'sticker')
 if(i===boss)sprite('crown',x+32,y-13,27,25,'sticker')
 a.disabled=!available().includes(i);a.style.transform='rotate('+(i%2?2:-3)+'deg)'
 }
 box(453,24,173,269,'poster')
 {const c=atlas['boss'+boss],ar=c[3]/c[4],hh=Math.min(141,168/ar),hw=Math.round(hh*ar)
  spriteFit('boss'+boss,453+Math.round((173-hw)/2),27+Math.round((141-hh)/2),hw,Math.round(hh),boss===4||boss===5?'flip':'','contain')}
 box(456,149,168,27,'tag gold',names[boss]).style.transform='rotate(-4deg)'
 box(456,181,167,52,'hint',lines[boss]);box(460,238,159,19,'tag pink small','Difficulty    '+['★★','★','★★★','★','★★','★★','★★★'][boss])
 box(458,263,74,23,'tag ink tiny','Pick one')
 ;[0,1,2].forEach(i=>sprite('card'+(60+boss*5+i),538+i*28,261,25,27))
 sprite('pile',381,306,56,55)
 sprite('die4',138,320,35,35)
 box(182,310,184,22,'tag ink small','Fight '+(run.wins.length+1)+' of 5  /  '+names[boss])
 plank(453,302,171,46,'▶  Start!',()=>beginMatch(boss),true).style.fontSize='25px'
 btn(103,166,19,32,'◀',()=>cycle(-1),'pink');btn(431,166,19,32,'▶',()=>cycle(1),'pink')
}
function cycle(n){let a=available();boss=a[(a.indexOf(boss)+n+a.length)%a.length];select()}
function illustration(id){return 'card'+(atlas['card'+id]?id:cards[id].art)}
function card(id,x,y,w,h,fn,extra='',count=''){
 let c=cards[id],a=btn(x,y,w,h,'<b>'+c.name+'</b><span class=art style="width:100%;height:49%;'+((c.film!=null||c.cold||id>=60&&id<95)?paint(illustration(id)):paint(illustration(id),w-4,Math.round(h*0.49),'cover'))+'"></span><em>'+(c.atk?c.atk+' / '+c.hp+'  ':'')+c.effect+'</em><i>'+(scene===battle?cost(id):c.cost)+'</i>'+count,fn,'card '+((c.film!=null||c.cold||id>=60&&id<95)?'house ':'')+extra,c.name+' / '+c.effect)
 if(c.nightCard!=null)a.querySelector('.art').style.cssText='width:100%;height:49%;'+paint(illustration(id))
 if(c.film!=null)a.classList.add('filmcard');a.title=c.type+' • '+c.name+' • '+c.effect;return a
}
function library(build=false,back=menu,initialFilter="All",preset=data.deck){
 draft=preset.slice();filter=initialFilter;page=0;edit=build
 function show(){
 reset(show,5);box(119,45,504,280,'poster');sprite('duo',-8,258,143,117,'actor').style.cssText+=';z-index:40'
 sprite(edit?'Build Deck':'Card Collection',151,2,279,40)
 let ids=cards.map((c,i)=>i).filter(i=>filter==='Night Shift'?cards[i].nightCard!=null:filter==='Cinema'?cards[i].film!=null:filter==='Cold War'?cards[i].cold:filter==='All'||filter==='Deck'&&draft.includes(i)||cards[i].type===filter)
 if(typeof nightSign==='function')nightSign(7,6,48,104,()=>{filter='Night Shift';page=0;show()})
 ;['All','Units','Actions','Reality','Rules','Deck'].forEach((v,i)=>plank(131+i*81,51,76,19,v,()=>{filter=v;page=0;show()},v===filter))
 if(typeof coldHub==='function')plank(6,edit?275:183,104,26,'Cold War',()=>{filter='Cold War';page=0;show()},true)
 if(typeof cinema==='function'&&!edit)plank(6,216,104,29,'Cinema',()=>cinema(),true)
 const cols=edit?4:5,per=cols*2
 page=Math.min(page,Math.max(0,Math.ceil(ids.length/per)-1));ids.slice(page*per,page*per+per).forEach((id,j)=>{
 let n=draft.filter(i=>i===id).length
 card(id,edit?133+j%4*86:137+j%5*94,79+Math.floor(j/cols)*122,edit?78:86,109,()=>{
 if(!edit){
 stage.replaceChildren()
 sprite('felt',0,0,640,360);box(0,0,640,360,'shade')
 panel(cards[id].name,cards[id].effect,41,277)
 if(cards[id].nightCard!=null)sprite(illustration(id),211,119,218,139)
 else sprite(illustration(id),cards[id].film!=null?266:248,115,cards[id].film!=null?108:144,144)
 plank(260,271,120,27,'Back',show)
 return
 }
 if(n===2||draft.length===30&&n||filter==='Deck'&&n)draft.splice(draft.indexOf(id),1)
 else if(draft.length<30)draft.push(id)
 show()
 },'',edit?'<small>× '+n+'</small>':'')
 })
 plank(5,90,105,29,edit?'Collection':'Build Deck',()=>{edit=!edit;page=0;filter='All';show()},true)
 plank(6,129,104,27,'Back',back)
 if(edit){
 plank(6,166,104,27,'Auto build',()=>{draft=starter.slice();show()})
 if(data.unlocked)plank(6,237,104,28,'Muscle Club',()=>{draft=starter.map((id,i)=>i<8?25+i:id);show()},true).style.fontSize='12px';plank(6,201,104,27,'Clear',()=>{draft=[];filter='All';page=0;show()})
 plank(473,8,147,27,'Save deck',()=>{data.deck=draft.slice();save();back()},true).disabled=draft.length!==30;box(430,11,38,21,'tag ink small',draft.length+'/30')
 const tally={};draft.forEach(i=>tally[i]=(tally[i]||0)+1)
 const rows=Object.entries(tally).sort((a,b)=>b[1]-a[1]||cards[a[0]].name.localeCompare(cards[b[0]].name))
  .map(([i,n])=>cards[i].name+' ×'+n).join('<br>')
 box(470,74,148,240,'tag ink','<b style="display:block;font-size:12px;margin-bottom:4px">Deck list · '+draft.length+'/30</b><span style="display:block;column-count:2;column-gap:7px;font-size:8px;line-height:1.3;text-align:left;text-transform:none;white-space:normal;overflow-y:auto;max-height:198px;scrollbar-width:thin">'+rows+'</span>')
 }else plank(475,9,139,25,'Play',()=>beginMatch(-1),true)
 plank(129,331,49,22,'Prev',()=>{page--;show()}).disabled=!page
 box(184,330,378,24,'hint',edit?'Click to add. At two copies or a full deck, click to remove.':'Page '+(page+1)+' of '+Math.max(1,Math.ceil(ids.length/per))+'  /  '+ids.length+' cards  /  Click one to inspect.')
 plank(568,331,48,22,'Next',()=>{page++;show()}).disabled=(page+1)*per>=ids.length
 }
 show()
}
function beginMatch(b){
 if(b<0)run=null
 start(run?run.deck:data.deck,b,Date.now()>>>0);bark(b<0?'Make it quick.':lines[b]);refresh()
}
function refresh(){
 sel=unit=-1
 if(run)run.match=m;else data.quick=m
 save();battle()
}
function battle(){
 if(m.night!=null)nightArena()
 else reset(battle,rooms[m.boss]||0)
 const rival=m.night!=null?nightCast[m.night][0]:names[m.boss]||'Rival'
 let [p,q]=m.p,live=m.phase==='play'&&!(m.t%2),target=unit>=0||p.h[sel]===5
 if(active(18))stage.classList.add('cheap');if(m.phase==='deal')stage.classList.add('opening')
 if(['game','reveal','score','ad','choose'].includes(m.phase)){
 
 mode()
 box(6,7,115,28,'tag ink stat','You ♥ '+p.hp)
 box(504,7,131,28,'tag ink small',rival+' ♥ '+q.hp)
 plank(554,313,74,28,'Pause',pause)
 return
 }
 if(m.boss<0)sprite('pile',-9,242,89,82)
 let info=box(175,61,177,51,'hint hoverinfo','')
 info.hidden=true
 if(m.note){info.hidden=false;info.innerText=m.note}
 let rules=[14,15,17,18].filter(active).map(i=>cards[i].name)
 box(163,4,164,16,'hint','Round '+(1+(m.t>>1))+' / '+(rules.join(' + ')||'Normal rules'))
 box(5,1,72,31,'tag rip','YOU').style.cssText+=';'+paint('scrap');box(5,29,76,27,'tag ink stat','♥ '+p.hp)
 box(m.boss<0?5:85,m.boss<0?59:6,71,23,'tag ink stat','ϟ '+p.e+' / '+Math.min(6,3+(m.t>>1)))
 let rx=m.boss<0?560:347
 let ribbon=box(rx,2,m.boss<0?78:119,29,'tag rip',rival)
 ribbon.style.cssText+=';'+paint('scrap')
 btn(rx+5,30,69,26,'♥ '+q.hp,()=>{if(unit>=0&&!q.u.length){attack(unit,-1);refresh()}},'ink stat '+(unit>=0&&!q.u.length?'glow':''))
 btn(578,249,49,20,'Pause',pause,'small')
 box(163,21,164,15,'hint',q.h.length+' in hand · '+q.deck.length+' left · ϟ '+q.e)
 for(let [who,person] of m.p.entries())person.u.forEach((u,i)=>{
 let a=btn((who?331:126)+i*63,m.night!=null?155:127,57,68,'<span class=art style="width:50px;height:47px;'+paint(illustration(u.id))+'"></span><strong>'+(u.ready?'★ ':'')+power(u)+' / ♥ '+u.hp+'</strong>',()=>{
 if(!live)return
 if(who){if(unit>=0)attack(unit,i);else if(p.h[sel]===5)play(sel,i);else return;refresh()}
 else if(u.ready){unit=unit===i?-1:i;sel=-1;battle()}
 },'unit '+((who?target:unit===i)?'glow':''),cards[u.id].name)
 a.style.transform='rotate('+(who?5:-5)+'deg)';a.onmouseenter=()=>{if(!live)return;info.hidden=false;info.innerText=cards[u.id].name+' / '+cards[u.id].effect};a.onmouseleave=()=>info.hidden=true
 })
 box(8,284,88,40,'tag ink small','Deck '+p.deck.length+'<br>Bin '+p.bin.length)
 inkLabel(btn(538,293,94,48,'End Turn',()=>{m.note='';end();refresh()},'plank'),'End Turn').disabled=!live
 stage.lastChild.style.cssText+=';transform:rotate(-12deg);font-size:20px'+(m.boss===6?';filter:hue-rotate(65deg) brightness(1.35)':'')
 let step=Math.min(86,446/p.h.length),w=Math.min(82,step+1)
 p.h.forEach((id,i)=>{
 let k=i-(p.h.length-1)/2
 let a=card(id,317+k*step-w/2,230+Math.abs(k)*4,w,114,()=>{
 if(m.phase==='discard'){p.bin.push(p.h.splice(i,1)[0]);m.phase='play';refresh();return}
 if(!live)return
 if(!legal(id)){info.hidden=false;info.innerText=breaker(id)&&m.cool>m.t?'Reality is cooling down.':cards[id].atk&&p.u.length===3?'Your table is full.':id===5&&!q.u.length?'No enemy units.':'Not enough energy.';return}
 if(id===5||breaker(id)){sel=i;unit=-1;battle();return}
 play(i);refresh()
 },(sel===i?'on ':'')+(w<68?'compact':''))
 a.style.transform='rotate('+k*4+'deg)'
 let old=info.innerText
 a.onfocus=a.onmouseenter=()=>{if(m.phase==='deal')return;info.hidden=false;info.innerText=cards[id].name+' / '+cards[id].effect}
 a.onblur=a.onmouseleave=()=>{info.hidden=true;info.innerText=old}
 })
 if(m.phase==='deal'){
 box(158,104,320,20,'hint',m.boss<0?'Opening hand  /  Swap all five once?':'House hand  /  Swap for your own deck?')
 plank(187,198,107,23,'Mulligan',()=>{mulligan();refresh()})
 plank(364,197,107,22,'Keep',()=>{delete m.reserve;m.phase='play';refresh()},true)
 }else if(m.phase==='discard')box(199,204,239,21,'tag gold','Discard one card')
 else if(m.phase==='play'){
 if(!live){info.hidden=false;info.innerText='Rival is thinking…';timer=setTimeout(()=>{m.note='';ai();refresh()},650)}
 else if(target)box(180,m.night!=null?130:208,278,18,'tag gold small',q.u.length?'Pick a rival unit':'Hit the rival heart')
 else if(sel>=0){panel(cards[p.h[sel]].name,cards[p.h[sel]].effect+' Ends your turn.',105,124);plank(194,184,108,29,'Cancel',refresh);plank(339,184,108,29,'Switch',()=>{play(sel);refresh()},true)}
 }else if(m.phase==='over')result()
 else mode()
}
function pause(){
 clearTimeout(timer);reset(pause);panel('Paused','Progress saved.',58,242)
 ;[['Resume',battle],['Options',()=>options(pause)],['How to play',()=>help(pause)],['Main menu',menu]].forEach(([t,f],i)=>plank(231,130+i*37,178,29,t,f,!i))
}
function mode(){
 let g=m.g
 if(m.phase==='ad'){
 panel('Commercial Break','',40,279)
 spriteFit('adframe',176,90,288,150,'','cover')
 box(150,246,340,18,'hint','MEAT MAX! Bigger. Juicier. Legally food.')
 plank(174,273,132,29,'Heal 2',()=>{hit(m.p[0],-2);m.phase='play';clean();refresh()},true)
 plank(321,273,152,29,'Draw & lose 1 HP',()=>{draw(m.p[0]);hit(m.p[0],1);m.phase='play';clean();refresh()});return
 }
 if(m.phase==='choose'){
 panel('Wrong Channel','Pick your poison.',62,233)
 m.options.forEach((id,i)=>card(id,215+i*119,137,91,135,()=>{challenge(id);refresh()}));return
 }
 let c=cards[g.id],go=i=>{act(i);refresh()}
 if(m.phase==='score'){
 panel(g.a===g.b?'A draw!':g.a>g.b?'You win!':'Rival wins!',g.msg,75,213)
 box(188,151,265,31,'tag gold','You '+g.a+'  /  '+g.b+' Rival')
 box(166,192,306,24,'hint',g.delta.map((n,i)=>(i?'Rival ':'You ')+(n>0?'+':'')+n+' HP').join('   /   ')+(g.id===13&&g.a!==g.b?' • Winner draws':''))
 btn(236,235,168,31,'Back to the table',()=>{clean();if(m.phase!=='over')end();refresh()},'pink');return
 }
 if(m.phase==='reveal'){
 panel('Reality Breaker!',(m.t%2?'Rival':'You')+' played '+c.name,44,271)
 if(m.boss>=0)box(383,138,105,98,'hint','Switch to call a 2/2. Win for 4/4. Full table? Draw instead.').style.fontSize='11px'
 card(g.id,267,112,106,143,()=>{m.phase='game';refresh()})
 btn(238,269,164,31,'Let’s go!',()=>{tone(440,.35);m.phase='game';refresh()},'gold');return
 }
 // No framed panel here any more: the room is dimmed and the challenge sits on
 // hand-made paper scraps, the way the other mini-game screens are staged.
 shade()
 const strip=(x,y,w,h,text,rot=0)=>{
  sprite('scrap',x,y,w,h)
  const t=box(x+8,y+2,w-16,h-4,'crt',text)
  t.style.cssText+=';color:#251422;font:italic 12px Impact;line-height:1.15'
  if(rot)t.style.transform='rotate('+rot+'deg)'
  return t
 }
 strip(166,18,308,40,c.name,0).style.font='italic 20px Impact'
 strip(158,64,324,26,c.effect)
 strip(150,96,110,24,'You '+g.a)
 strip(380,96,110,24,g.b+' Rival')
 strip(158,318,324,24,g.msg||'No time limit.')
 if(c.cold){coldRender(g,go);return}
 if(g.id>=60&&g.id<95){renderThemeMode(g,go);return}
 if(g.id===95){
  ;['Left','Up','Down','Right'].forEach((t,i)=>{
   let a=btn(154+i*84,148,80,88,'',()=>go(i),''+(g.seq[g.n]===i?'on':''))
   a.style.cssText+=';background:none;background-color:transparent;border:0;box-shadow:none'
   a.innerHTML='<span class="art" style="width:100%;height:100%;'+paint('beat'+i,80,88,'contain')+'"></span>'
   a.setAttribute('aria-label',t+' beat')
  })
  box(163,242,314,20,'hint','Bar '+(g.n+1)+' of twelve  /  tap the lane the beat lands on')
 }
 if(g.id===96){
  let mv=chessMoves(g.bd,-1),targets=new Set(mv.filter(([f])=>f===g.sel).map(([,t])=>t))
  for(let i=0;i<9;i++){
   let v=g.bd[i],r=Math.floor(i/3),c=i%3
   let a=btn(218+c*68,118+r*68,62,62,'',()=>{
    if(v===-1)return go(i)
    if(targets.has(i))return go((g.sel+1)*9+i)
   },''+(targets.has(i)?' on':''))
   a.style.cssText+=';background-image:none;padding:0;border:0;box-shadow:none;border-radius:4px'
   a.innerHTML='<span class="art" style="position:absolute;inset:0;'+paint('cell0',62,62,'cover')+';opacity:'+(targets.has(i)?'1':'.82')+'"></span>'+
     (v?'<span class="art" style="position:absolute;left:9px;top:4px;width:44px;height:56px;'+paint(v===-1?'pawn0':'pawn1',44,56,'cover')+'"></span>':'')
   a.setAttribute('aria-label',v===-1?'Your pawn':v===1?'Rival pawn':'Empty square')
  }
 }
 if(g.id===9){
 g.d[0].forEach((d,j)=>{
  let a=btn(225+j*99,132,86,88,'',()=>go(j),'')
  a.innerHTML='<span class="art" style="width:100%;height:100%;'+paint('die'+(d-1),86,88,'cover')+'"></span>'
  a.style.background='none';a.style.border='0';a.style.boxShadow='none';a.style.backgroundColor='transparent'
  a.setAttribute('aria-label','Die '+(d)+' / reroll')
  a.disabled=!g.left
 })
 box(169,228,300,21,'hint','Click a die to reroll  /  '+g.left+' left')
 btn(233,259,172,39,'Lock and reveal',()=>go(2),'gold')
 }
 if(g.id===10){
 g.x.forEach((v,i)=>{let a=btn(231+i%6*29,118+Math.floor(i/6)*29,28,28,'',()=>go(i),'token '+(g.pick===i?'on':''));a.innerHTML='<span class="art" style="width:100%;height:100%;'+paint('token'+v)+'"></span>';a.setAttribute('aria-label',['Heart','Star','Diamond','Circle','Triangle'][v]);a.style.backgroundColor='#2a1726'})
 box(155,142,67,46,'tag pink',3-g.n+' swaps')
 if(g.shuffle)plank(412,143,68,29,'Shuffle',()=>go(36),true)
 box(168,295,300,17,'hint','Pick two adjacent tiles to make a line of three.')
 }
 if(g.id===11){box(280,128,78,98,'tag',g.v).style.fontSize='44px';['Lower','Higher'].forEach((t,i)=>btn(205+i*120,250,111,36,t,()=>go(i),'pink'))}
 if(g.id===12){
  paper(185,150,270,31,'First to two  /  Round '+(g.n+1)+' of 5')
  ;['Rock','Paper','Scissors'].forEach((t,i)=>{
   const a=btn(150+i*118,182,114,128,'',()=>go(i),'')
   a.innerHTML='<span class="art" style="display:block;margin:0 auto;width:92px;height:84px;overflow:hidden;'+paint('rps'+i,92,84,'contain')+'"></span>'
    +'<span style="position:absolute;left:0;right:0;bottom:2px;text-align:center;font:italic 12px Impact;letter-spacing:1px;color:#f3e2c1;text-shadow:0 1px 2px #000">'+t+'</span>'
   a.style.cssText+=';background:none;background-color:transparent;border:0;box-shadow:none'
   a.setAttribute('aria-label',t)
  })
 }
 if(g.id===13){box(186,139,263,28,'tag','Place '+(3-g.n)+' more tokens');['Cash','Dignity','Couch'].forEach((t,i)=>btn(161+i*106,187,99,55,t+'<br>'+g.bets[i],()=>go(i),'pink'));btn(212,260,100,32,'Reset',()=>go(3));plank(323,260,100,32,'Deal',()=>go(4),true).disabled=g.n!==3}
}
function result(){
 if(m.night!=null)return nightResult()
 if(run?.cold)return coldResult()
 let win=m.result===1
 stage.replaceChildren()
 sprite(['den','ring','warden','lab','witch','office','factory','outpost'][m.boss+1]||'den',0,0,640,360)
 box(0,0,640,360,'shade')
 panel(win?'You win!':m.result?'You lose!':'Draw!',(win?'The universe regrets this.':'The universe shrugs.')+'<br>'+m.p.map(p=>p.hp+' HP').join(' vs '),69,223)
 const wounds=m.hits?m.hits.join(' / '):'—'
 box(170,163,300,23,'tag gold small','Round '+Math.min(30,1+(m.t>>1))+'  ·  Damage taken '+wounds+'  ·  Cards played '+m.log.length)
 sprite(win?'dog':'rabbit',157,189,112,97)
 plank(292,194,172,34,run&&win?'Claim reward':'Rematch',()=>{
 if(!run||!win)return beginMatch(m.boss)
 run.wins.push(m.boss);run.match=null
 run.reward=mix(cards.map((_,i)=>i).filter(id=>run.deck.filter(i=>i===id).length<2)).slice(0,3);save();reward()
 },'gold')
 plank(292,239,172,32,run&&!win?'End run':'Main menu',()=>{if(run&&!win){run.done='Retired';run.match=null}else if(!run)data.quick=null;save();menu()},'pink')
}
function reward(){
 reset(reward,5);panel('Pick one','Add a card to your run.',44,269)
 run.reward.forEach((id,j)=>card(id,166+j*108,128,91,145,()=>{
 run.deck.push(id);run.reward=null
 if(run.wins.length===5){run.done='Champion';data.unlocked=true;save();reset(menu);panel('Season finale','Five rivals down. Muscle Club starter unlocked!',95,163);btn(254,199,132,31,'Credits',credits);return}
 boss=available()[0];save()
 if(run.wins.length===2){run.trim=true;save();removeOne();return}select()
 }))
}
function removeOne(page=0){
 reset(()=>removeOne(page),5)
 box(46,14,548,329,'poster')
 sprite('headCutonecard',205,14,211,49)
 const pages=Math.ceil(run.deck.length/12)
 run.deck.slice(page*12,page*12+12).forEach((id,j)=>{
 card(id,66+j%6*86,72+Math.floor(j/6)*116,78,103,()=>{
 run.deck.splice(page*12+j,1);run.trim=false;save();select()
 })
 })
 plank(62,305,86,29,'Prev',()=>removeOne(page-1)).disabled=page===0
 box(154,308,223,23,'hint','Click a card to remove it  /  '+(page+1)+' of '+pages)
 plank(386,305,86,29,'Next',()=>removeOne(page+1)).disabled=page+1>=pages
 plank(486,305,86,29,'Skip',()=>{run.trim=false;save();select()},true)
}
if(typeof coldInstall==='function')coldInstall()
function credits(){reset(credits);panel('What the Deck?!','Original concept and story by the creator.<br>Game implementation by Codex. AI-assisted artwork.',80,197);plank(256,218,128,30,'Main menu',menu)}
document.onkeydown=e=>{
 if(e.key==='Escape'){
 if(scene===battle)sel>=0||unit>=0?refresh():pause()
 else if(scene===pause)battle()
 else if(scene!==menu)menu()
 }
 if(scene===battle&&sel<0&&m.phase==='play'&&!(m.t%2)&&e.key.toLowerCase()===data.key){end();refresh()}
}
menu()





