const films=[
 ['High Priest',3,'Heal 1 per film in your bin, up to 5.',3,4],
 ['Sister Noir',2,'Block the next switch this round.',2,2],
 ['Pyramid',2,'Gain 3 energy with 3 allies. Else draw.'],
 ['Glitter Riot',2,'Other allies gain 1 ATK.',2,3],
 ['Bunker',2,'Break the Nazi line. Front foe loses 3 ATK, min 1.'],
 ['Reverse',3,'Ready your front. Restore lost base HP.'],
 ['Twin Grin',3,'Call a 2/1 double if space allows.',2,3],
 ['The Circle',2,'Lose 2 HP. All allies gain 2 HP. Draw.'],
 ['Saucer',2,'Stun the strongest foe. Alone? Draw.'],
 ['Deep One',5,'Weaken every foe by 1 ATK, min 1.',5,6],
 ['Undead',1,'Draw one on death.',2,1],
 ['Ronin',3,'Rush if you have no other allies.',4,3],
 ['Night Shift',2,'Rush. Lose 1 HP.',3,2],
 ['Moth Queen',4,'All other allies gain 2 HP.',3,5],
 ['Acid Trip',1,'Swap front foe ATK and HP. Else draw.'],
 ['The Diver',2,'Find the next film in your deck.',1,3],
 ['Wax House',2,'Copy front foe as a 1 HP token. Else draw.'],
 ['Last Train',2,'Return the last fallen film unit. Draw.'],
 ['Full Moon',4,'Rush below 16 hero HP.',5,4],
 ['Red Shoes',1,'Ready your front. It loses 2 HP.'],
 ['Neon Ninja',3,'Hit the rear foe for 2 or face for 1.',3,2],
 ['Swamp King',4,'Gain 1 HP per foe.',4,4],
 ['Mirror Maze',2,'Reverse both lines. Draw one.'],
 ['Final Cut',3,'Hit rival for 2 plus up to 4 films in bin.']
]
const filmStart=cards.length
const filmDeck=films.map((_,i)=>filmStart+i).concat([1,6,10,11,15,17].map(i=>filmStart+i))
films.forEach(([name,cost,effect,atk=0,hp=0],film)=>{
 const sheet='midnight'+(1+Math.floor(film/12))
 sheets[sheet]=[1254,1254]
 atlas['card'+cards.length]=[sheet,Math.round(film%4*313.5)+2,Math.floor(film%12/4)*418+2,309,414]
 cards.push({name,cost,effect,atk,hp,film,type:atk?'Units':'Actions'})
})
function projectFilm(i,p,q){
 const actor=p.u.at(-1),f=p.u[0],r=q.u[0],stock=p.bin.filter(id=>cards[id].film!=null).length
 const atk=u=>u.atk??cards[u.id].atk
 const other=p.u.slice(0,-1)
 switch(i){
 case 0:hit(p,-Math.min(stock,5));break
 case 1:p.block=true;break
 case 2:if(p.u.length===3)p.e=Math.min(6,p.e+3);else draw(p);break
 case 3:other.forEach(u=>u.atk=atk(u)+1);break
 case 4:if(r)r.atk=Math.max(1,atk(r)-3);break
 case 5:if(f){f.ready=true;f.hp=Math.max(f.hp,cards[f.id].hp)}break
 case 6:if(p.u.length<3)p.u.push({id:actor.id,atk:2,hp:1,ready:false,token:true});break
 case 7:hit(p,2);p.u.forEach(u=>u.hp+=2);draw(p);break
 case 8:if(r)q.u.reduce((a,b)=>atk(a)>=atk(b)?a:b).stun=true;else draw(p);break
 case 9:q.u.forEach(u=>u.atk=Math.max(1,atk(u)-1));break
 case 11:actor.ready=!other.length;break
 case 12:actor.ready=true;hit(p,1);break
 case 13:other.forEach(u=>u.hp+=2);break
 case 14:if(r)[r.hp,r.atk]=[atk(r),r.hp];else draw(p);break
 case 15:{let k=p.deck.findLastIndex(id=>cards[id].film!=null);if(k>=0)p.h.push(...p.deck.splice(k,1));break}
 case 16:if(r&&p.u.length<3)p.u.push({id:r.id,atk:atk(r),hp:1,ready:false,token:true});else draw(p);break
 case 17:{let k=p.bin.findLastIndex(id=>cards[id].film!=null&&cards[id].atk);if(k>=0)p.h.push(...p.bin.splice(k,1));draw(p);break}
 case 18:actor.ready=p.hp<16;break
 case 19:if(f){f.ready=true;hit(f,2)}break
 case 20:hit(q.u.at(-1)||q,r?2:1);break
 case 21:actor.hp+=q.u.length;break
 case 22:p.u.reverse();q.u.reverse();draw(p);break
 case 23:hit(q,2+Math.min(4,stock-1));break
 }
}
function cinema(volume=0){
 reset(()=>cinema(volume),5);stage.replaceChildren()
 sprite('felt',0,0,640,360);shade()
 paper(183,1,274,39,'MIDNIGHT CINEMA   /   VOL. '+(volume+1),18)
 plank(16,8,90,27,'Back',()=>library(false))
 plank(504,7,119,29,'Load deck',()=>library(true,menu,'Cinema',filmDeck))
 films.slice(volume*12,volume*12+12).forEach(([name,cost,effect,atk,hp],j)=>{
 const id=filmStart+volume*12+j
 const b=btn(36+j%6*96,43+Math.floor(j/6)*138,94,126,'',()=>{
 stage.replaceChildren();sprite('felt',0,0,640,360);shade()
 sprite('card'+id,54,16,245,328)
 paper(318,65,284,48,name,22)
 box(325,131,267,86,'panel',(atk?'Unit  /  '+atk+' ATK  ·  '+hp+' HP':'Action')+'  /  Cost '+cost+'<p>'+effect+'</p>')
 plank(376,255,156,40,'Back',()=>cinema(volume))
 },'filmprint',name)
 b.style.cssText+=';'+paint('card'+id)
 })
 plank(229,318,182,33,volume?'Previous reel':'Next reel',()=>cinema(1-volume),true)
}
