const cards=[]
function add(name,cost,effect,atk=0,hp=0){
 cards.push({name,cost,effect,atk,hp,type:atk?'Units':cards.length>=9&&cards.length<=13?'Reality':cards.length>=14&&cards.length<=17?'Rules':'Actions'})
}
add('Gym Bro',2,'Never skips leg day.',3,3)
add('Captain Beef',3,'Fully marinated.',4,4)
add('Beach Daddy',4,'SPF 600.',5,6)
add('Bunny Intern',1,'Draw one on death.',1,2)
add('Retired Demon',3,'Heal 1 at turn end.',3,5)
add('Cheap Shot',1,'Hit a rival unit for 2.')
add('First Aid',2,'Heal 4 HP.')
add('Bad Advice',1,'Draw two. Discard one.')
add('Not Today',2,'Block the next switch this round.')
add('Nice Dice, Bro!',3,'Roll two dice. High sum hits for 6.')
add('Match My Balls',3,'Three swaps. High score hits for 6.')
add('Trust Me, Bro',2,'Higher or lower? Best of three hits for 4.')
add('Hands Off',2,'Rock, paper, scissors. Winner hits for 4.')
add("Let's Get Divorced",3,'Split three bets. Win to draw and hit for 3.')
add('Opposite Day',3,'Reverse healing and damage for a round.')
add('Math Is Cancelled',2,'All attacks become 1 for a round.')
add('Communism',2,'Split energy. Rival gets odd point.')
add('Inflation',2,'Actions cost 1 more for a round.')
add('Budget Cuts',1,'Cheap ink for one round.')
add('Commercial Break',2,'Heal 2 or draw one and lose 1 HP.')
add('Wrong Channel',3,'Pick one of two challenges.')
;['El Tigre','Leather Daddy','The Orderly','Muscle Mage','The Champ','The Medium','Hot Rod','Mr. Perfect','The Butcher','Lab Partner','Big Tony','Sun King','The Bouncer','Hunk Zero','The Captain','Pink Panther','El Guapo','The Doctor','The Sheriff','Boiler Room Bob','Night Shift','Sugar Daddy','Big Al','The Duke','El Toro','Party Animal','The Undertaker','Professor Pec','Oil Baron','The Judge','Coach','The Foreman','Max Voltage','Tank','Lover Boy','Grim Jim','Dr. Love','Thunder Thighs','The Host'].forEach((n,i)=>{
 let a=i%6,c=i%5+1
 if(i>=30){
   const [cost,text,attack,health]=[
     [2,'Your weakest ally gains 2 HP.',2,2],
     [3,'Draw a card on entry.',2,4],
     [3,'Gain 1 energy on entry.',3,3],
     [5,'Hit all rival units for 1.',4,5],
     [2,'Heal 1 per ally, including me.',2,3],
     [4,'Hit the weakest foe for 2.',3,4],
     [3,'Heal your other units for 2.',3,3],
     [4,'Rush. Take 2 damage.',5,4],
     [5,'Draw a Reality card.',4,6]
   ][i-30]
   add(n,cost,text,attack,health)
   return
 }
 add(n,c,['Rush','Draw one on death.','Heal 1 at turn end.','Hit rival for 1 on entry.','Heal 2 on entry.','Rush'][a],c+(a===5?1:0),a===5?Math.max(1,c-1):a===0?c:c+1+(i%2))
})
const starter=[0,1,2,3,4,21,22,24,5,6,7,8,9,10,11,12,13,14,95,96,25,30,52,53,0,1,3,21,57,59]
let m
function rand(n){m.seed=(Math.imul(m.seed,1664525)+1013904223)>>>0;return Math.floor(m.seed/4294967296*n)}
function mix(a){a=[...a];for(let i=a.length-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function start(deck,boss,seed){
 m={seed,boss,t:0,until:{},cool:0,p:[],phase:'deal',log:[],hits:[0,0]}
 const themed=boss>=0&&typeof houseHand==='function'
 for(let d of [deck,themed?bossDeck(boss):starter]){
   let pool=mix(d)
   let h=themed&&!m.p.length?houseHand(pool,boss):pool.splice(0,5)
   m.p.push({hp:30,e:3,deck:pool,h,u:[],fat:0,bin:[]})
 }
 if(themed)houseTable(boss)
 begin()
}
function mulligan(){
 if(m.phase!=='deal')return
 const p=m.p[0],old=m.reserve||p.h
 p.h=p.deck.splice(0,5)
 p.deck=mix([...p.deck,...old])
 delete m.reserve
 m.phase='play'
}
function active(id){return m.until[id]>m.t}
function loseHp(target,amount){
 const side=m.p.indexOf(target)
 if(side>=0&&amount>0){
   // Count only HP actually lost (fatigue included), not overkill or healing.
   m.hits??=[0,0]
   m.hits[side]+=Math.min(Math.max(0,target.hp),amount)
 }
 target.hp=Math.min(side<0?99:(target.maxHP??30),target.hp-amount)
}
function hit(p,n){
 let amount=active(14)?-n:n
 if(amount>0&&p.markedUntil>m.t)amount+=2
 loseHp(p,amount)
}
function draw(p){if(!p.deck.length)loseHp(p,++p.fat);else (p.h.length<8?p.h:p.bin).push(p.deck.pop())}
function begin(){
 let p=m.p[m.t%2];p.e=Math.min(6,3+(m.t>>1));p.block=false
 p.u.forEach(u=>{u.ready=!u.stun;delete u.stun})
 if(p.tax){p.e=Math.max(0,p.e-p.tax);p.tax=0}
 if(m.boss===6&&!(m.t%2))m.until[[15,17,18][(m.t/2)%3]]=m.t+2
 if(m.t)draw(p)
 if(m.night!=null&&m.t%4===0)nightRule()
}
function clean(){
 for(let p of m.p)p.u=p.u.filter(u=>{if(u.hp>0)return true;if(!u.token)p.bin.push(u.id);if(cards[u.id].effect.includes('death'))draw(p);return false})
 let [a,b]=m.p
 if(Math.min(a.hp,b.hp)<=0||m.t>=60){m.phase='over';m.result=a.hp<=0&&b.hp<=0?0:Math.sign(a.hp-b.hp)}
}
function end(){
 let p=m.p[m.t%2]
 p.u.forEach(u=>{if(cards[u.id].effect.includes('turn end'))hit(p,-1);if(u.decay)u.hp--})
 m.t++;clean();if(m.phase!=='over'){m.phase='play';begin();clean()}
}
function power(u){return active(15)?1:(u.atk??cards[u.id].atk)}
function attack(i,j){
 let p=m.p[m.t%2],q=m.p[1-m.t%2],u=p.u[i],v=q.u[j]
 if(m.phase!=='play'||!u?.ready||(!v&&q.u.length)||!Number.isInteger(i)||!Number.isInteger(j))return
 u.ready=false;hit(v||q,power(u));if(v)hit(u,power(v));clean()
}
function cost(id){let c=cards[id];return c.cost+Number(active(17)&&c.type==='Actions')}
function breaker(id){return cards[id]?.type==='Reality'||id===20}
function legal(id){
 const p=m.p[m.t%2]
 return !!cards[id]&&cost(id)<=p.e&&(!cards[id].atk||p.u.length<3)&&
  (id!==5||m.p[1-m.t%2].u.length>0)&&(!breaker(id)||m.t>=m.cool)
}
function deploy(id,p,q){
 const c=cards[id],weakest=units=>units.reduce((a,b)=>!a||b.hp<a.hp?b:a,null)
 const friend=weakest(p.u),foe=weakest(q.u)
 const actor={id,hp:c.hp,ready:c.effect==='Rush'||id===58}
 p.u.push(actor)
 if(id<51){
   if(c.effect.startsWith('Hit'))hit(q,1)
   if(c.effect.startsWith('Heal 2'))hit(p,-2)
   return
 }
 switch(id){
 case 51:(friend||actor).hp+=2;break
 case 52:draw(p);break
 case 53:p.e=Math.min(6,p.e+1);break
 case 54:q.u.forEach(u=>hit(u,1));break
 case 55:hit(p,-p.u.length);break
 case 56:if(foe)hit(foe,2);break
 case 57:p.u.filter(u=>u!==actor).forEach(u=>hit(u,-2));break
 case 58:hit(p,2);break
 case 59:{
   const index=p.deck.findIndex(v=>cards[v].type==='Reality')
   if(index>=0)p.h.push(...p.deck.splice(index,1))
   break
 }
 }
}
function play(i,j){
 let p=m.p[m.t%2],q=m.p[1-m.t%2],id=p.h[i],c=cards[id]
 if(m.phase!=='play'||!Number.isInteger(i)||!legal(id)||id===5&&(!Number.isInteger(j)||!q.u[j]))return
 p.e-=cost(id);p.h.splice(i,1);m.log.push(c.name)
 if(c.atk)deploy(id,p,q)
 else p.bin.push(id)
 if(c.film!=null)projectFilm(c.film,p,q)
 if(c.nightCard!=null)nightPlay(c.nightCard,p,q)
 if(id===5)hit(q.u[j],2)
 if(id===6)hit(p,-4)
 if(id===7){draw(p);draw(p);if(p.h.length){if(m.t%2)p.bin.push(p.h.pop());else m.phase='discard'}}
 if(id===8)p.block=true
 if([14,15,17,18].includes(id))m.until[id]=m.t+2
 if(id===16){let n=p.e+q.e;p.e=Math.floor(n/2);q.e=Math.ceil(n/2)}
 if(id===19){if(m.t%2)hit(p,-2);else m.phase='ad'}
 if(c.theme!=null&&!breaker(id))resolveTheme(id,p,q)
 if(breaker(id)){
 if(q.block){q.block=false;m.note='NOT TODAY! Switch blocked.';end();return}
 m.cool=m.t+3
 if(id===20){m.options=mix([9,10,11,12,13,95,96]).slice(0,2);if(m.t%2)challenge(m.options[0]);else m.phase='choose'}
 else challenge(id)
 }
 clean()
}
function ai(){
 let [q,p]=m.p
 for(let k=0;k<10&&m.phase==='play'&&m.t%2;k++){
 const choices=p.h.map((id,i)=>i).filter(i=>legal(p.h[i]))
 // Only use public information and our own hand. Remove a blocker before
 // trading into it, and take a winning attack before starting a challenge.
 const lethal=!q.u.length&&!active(14)&&p.u.reduce((sum,u)=>sum+(u.ready?power(u):0),0)>=q.hp
 if(!lethal&&!active(14)){
   const weak=q.u.findIndex(u=>u.hp<=2)
   const shot=choices.find(i=>p.h[i]===5)
   if(weak>=0&&shot!==undefined){play(shot,weak);continue}
   const slam=choices.find(i=>p.h[i]===60)
   if(slam!==undefined&&(q.u.length||q.hp<=3)){play(slam);continue}
   const sweep=choices.find(i=>[80,89,54,105,117].includes(p.h[i]))
   if(sweep!==undefined&&q.u.length>=2&&p.hp>1){play(sweep);continue}
   const removal=choices.find(i=>[97,109,115].includes(p.h[i]))
   if(removal!==undefined&&q.u.length){play(removal);continue}
 }
 let i=active(14)?-1:p.u.findIndex(u=>u.ready)
 if(i>=0){
   let j=q.u.findIndex(u=>power(p.u[i])>=u.hp&&power(u)<p.u[i].hp)
   if(j<0)j=q.u.findIndex(u=>power(p.u[i])>=u.hp)
   attack(i,Math.max(0,j));continue
 }
 if(!choices.length){end();break}
 let j=choices.find(i=>cards[p.h[i]].theme===m.boss&&breaker(p.h[i])&&q.u.length<=p.u.length)??
   choices.find(i=>[63,69,76,81,88].includes(p.h[i])&&p.u.length<2)??
   choices.find(i=>cards[p.h[i]].atk)??choices.find(i=>cards[p.h[i]].theme===m.boss)??
   choices.find(i=>breaker(p.h[i]))??choices[0]
 play(j,0)
 }
 if(m.phase==='play'&&m.t%2)end()
}
function runs(b){
 let s=new Set()
 for(let i=0;i<36;i++)for(let d of [1,6])if((d===1?i%6<4:i<24)&&b[i]===b[i+d]&&b[i]===b[i+d*2]){s.add(i);s.add(i+d);s.add(i+2*d)}
 return s
}
function swap(b,i,j){let x=[...b];[x[i],x[j]]=[x[j],x[i]];return x}
function moves(b){
 let a=[];for(let i=0;i<36;i++)for(let d of [1,6])if((d===1?i%6<5:i<30)&&runs(swap(b,i,i+d)).size)a.push([i,i+d])
 return a
}
function board(){let b;do{b=[];for(let i=0;i<36;i++){do{b[i]=rand(5)}while(i%6>=2&&b[i]===b[i-1]&&b[i]===b[i-2]||i>=12&&b[i]===b[i-6]&&b[i]===b[i-12])}}while(!moves(b).length);return b}
function clearTiles(b){
 let n=0
 for(let k=0;k<64;k++){let s=runs(b);if(!s.size)break;n+=s.size
 for(let x=0;x<6;x++){let a=b.filter((_,i)=>i%6===x&&!s.has(i));for(let y=5;y>=0;y--)b[x+y*6]=a.pop()??rand(5)}}
 return [moves(b).length&&!runs(b).size?b:board(),n]
}
function chessMoves(bd,side){
 let out=[]
 for(let i=0;i<9;i++){
  if(bd[i]!==side)continue
  let r=Math.floor(i/3),c=i%3,dr=side===-1?-1:1,nr=r+dr
  if(nr<0||nr>2)continue
  if(bd[nr*3+c]===0)out.push([i,nr*3+c])
  for(let dc of [-1,1]){
   let nc=c+dc
   if(nc<0||nc>2)continue
   if(bd[nr*3+nc]===-side)out.push([i,nr*3+nc])
  }
 }
 return out
}
function challenge(id){
 if(!breaker(id)||id===20)return
 let g=m.g={id,a:0,b:0,n:0,msg:'',bets:[0,0,0],cpu:[0,0,0]}
 m.phase='reveal'
 if(cards[id].cold){coldEnter(g);return}
 if(id>=60&&id<95){enterTheme(g);return}
 if(id===95){g.seq=Array.from({length:12},()=>rand(4))}
 if(id===96){g.bd=[1,1,1,0,0,0,-1,-1,-1];g.sel=null;g.msg='Tap a pawn, then a lit square.'}
 if(id===9){
 g.d=m.p.map(()=>[1+rand(6),1+rand(6)])
 let r=m.p.map(p=>1+Number(p.u.reduce((s,u)=>s+(u.ready?power(u):0),0)>=6))
 g.left=r[0];let d=g.d[1];while(r[1]--&&Math.min(...d)<4)d[d.indexOf(Math.min(...d))]=1+rand(6)
 }
 if(id===10){g.x=board();g.y=[...g.x];g.shuffle=m.p[0].u.length>=2}
 if(id===11)g.v=1+rand(13)
 if(id===12)g.next=rand(3)
 if(id===13)for(let i=0;i<3;i++)g.cpu[rand(3)]++
}
function act(i){
 if(m.phase!=='game'||!m.g||!Number.isInteger(i)||i<0)return
 let g=m.g,{id}=g
 if(i>({9:2,10:36,11:1,12:2,13:4,95:3,96:89}[id]??2))return
 if(id===9&&i<2&&!g.left||id===10&&i===36&&!g.shuffle||id===13&&i===4&&g.n!==3)return
 if(cards[id].cold&&!coldStep(g,i))return
 if(id>=60&&id<95&&!stepTheme(g,i))return
 if(id===95){
 if(i===g.seq[g.n]){g.a++;g.msg='Hit. Bar '+(g.n+1)+' landed.'}
 else{g.b++;g.msg='Missed. The beat was '+['Left','Up','Down','Right'][g.seq[g.n]]+'.'}
 if(++g.n<12)return
 }
 if(id===96){
  let mv=chessMoves(g.bd,-1)
  if(mv.length){
   if(i<9){g.sel=g.bd[i]===-1&&mv.some(([f])=>f===i)?i:null;return}
   let from=(i/9|0)-1,to=i%9
   if(!mv.some(([f,t])=>f===from&&t===to))return
   if(g.bd[to]===1)g.a++
   g.bd[to]=-1;g.bd[from]=0;g.sel=null
   let reply=chessMoves(g.bd,1)
   if(reply.length){
    let pick=reply.find(([f,t])=>g.bd[t]===-1)||reply[rand(reply.length)]
    let [rf,rt]=pick
    if(g.bd[rt]===-1)g.b++
    g.bd[rt]=1;g.bd[rf]=0
   }
   g.msg='Captures '+g.a+' to '+g.b
   if(++g.n<4&&g.bd.includes(-1)&&g.bd.includes(1)){
     if(chessMoves(g.bd,-1).length)return
     g.msg='No moves left. The board settles.'
   }
  } else g.msg='No moves left. The board settles.'
 }
 if(id===9){if(i<2&&g.left){g.d[0][i]=1+rand(6);g.left--;return}
 ;[g.a,g.b]=g.d.map(d=>d[0]+d[1]);g.msg=g.d.map(d=>d.join(' + ')).join('   vs   ')}
 if(id===10){
 if(i===36&&g.shuffle){g.x=board();g.shuffle=false;delete g.pick;return}
 if(g.pick==null){g.pick=i;return}
 let j=g.pick;delete g.pick
 if(!moves(g.x).some(([a,b])=>a===Math.min(i,j)&&b===Math.max(i,j))){g.msg='Swap neighbors to line up three.';return}
 let [x,a]=clearTiles(swap(g.x,i,j)),ms=moves(g.y),[y,b]=clearTiles(swap(g.y,...ms[rand(ms.length)]))
 g.x=x;g.y=y;g.a+=a;g.b+=b;g.msg='+'+a+'   Rival +'+b;if(++g.n<3)return
 }
 if(id===11){let cpu=g.v<7?1:0,v=1+rand(13);if(v!==g.v){g.a+=Number(i===Number(v>g.v));g.b+=Number(cpu===Number(v>g.v))}
 g.msg=g.v+' to '+v+' / Rival picked '+(cpu?'higher':'lower');g.v=v;if(++g.n<3)return}
 if(id===12){let r=(i-g.next+3)%3;g.a+=Number(r===1);g.b+=Number(r===2);let names=['Rock','Paper','Scissors'];g.msg=names[i]+' vs '+names[g.next];g.next=rand(3);if(++g.n<5&&Math.max(g.a,g.b)<2)return}
 if(id===13){if(i<3){if(g.n<3){g.bets[i]++;g.n++}return}
 if(i===3){g.n=0;g.bets.fill(0);return}
 g.bets.forEach((v,j)=>{g.a+=Number(v>g.cpu[j]);g.b+=Number(v<g.cpu[j])});g.msg=g.bets.join('/')+' vs '+g.cpu.join('/')}
 let old=m.p.map(p=>p.hp)
 if(g.a!==g.b){let w=Number(g.b>g.a);hit(m.p[1-w],cards[id].stakes??[6,6,4,4,3][id-9]);if(id===13)draw(m.p[w])}
 if(m.boss>=0&&m.p.every(p=>p.hp>0)){
   const side=m.t%2,p=m.p[side]
   const value=(side?g.b>g.a:g.a>g.b)?4:2
   const name=side?'Rival':'You'
   if(p.u.length<3){
     const id=[37,33,30,55,49,34,39,59,50,34,22][m.boss]
     p.u.push({id,atk:value,hp:value,token:true,ready:false})
     g.msg+=' / '+name+' +'+value+'/'+value
   }else{
     draw(p)
     g.msg+=' / '+name+' drew one'
   }
 }
 g.delta=m.p.map((p,i)=>p.hp-old[i]);m.phase='score'
}
