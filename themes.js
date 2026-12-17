// Card IDs are part of the save format. Each house owns a five-card spread.
// The last two fields are fallback illustration and optional challenge stakes.
const houseCards = [
  [
    ['Body Slam', 3, 'Hit front for 5, back for 1. Empty? Face for 3.', 5],
    ['Mask Swap', 1, 'Swap front attacks. Draw if either is absent.', 21],
    ['Lucha Roulette', 3, 'Bet on the wheel. High score hits for 5.', 9, 5],
    ['Tag Team', 3, 'Call two 2/2 wrestlers. Full ring? Draw.', 37],
    ['Cage Match', 2, 'Front units fight twice. Solo? Draw.', 46]
  ], [
    ['Submission', 1, 'Front foe takes +2 damage this turn. Else draw.', 22],
    ['Power Bottom', 1, 'Swap front ATK and HP. Alone? Draw.', 15],
    ['Safeword?', 2, 'Roll or bank. Over 13 busts. Prize: 4 damage.', 8, 4],
    ['Leather Up', 2, 'Front gains 3 HP or summon a 2/3 guard.', 22],
    ['Group Session', 3, 'Call two guards, 3/2 and 2/3. Full? Draw.', 24]
  ], [
    ['Gene Splicing', 2, 'Fuse your first two units. Too few? Draw.', 23],
    ['Test Subject', 3, 'Spawn a random 3–5 / 2–4 mutant. Full? Draw.', 34],
    ['Mutation Protocol', 3, 'Match genes for 3 rounds. Prize: 5 damage.', 30, 5],
    ['Body Upgrade', 2, 'Double front ATK. Lose 1 HP per turn. Else draw.', 15],
    ['Lab Accident', 1, 'All units gain 2 ATK or lose 2 HP. Draw.', 20]
  ], [
    ['Hex Your Turn', 2, 'Rival loses 1 energy next turn. Draw.', 26],
    ['Muscle Summon', 3, 'Call a 4–6 / 3 hunk. Full? Heal 3.', 2],
    ['This Is a Dating Sim Now', 3, 'Win three dates on points. Prize: 5 damage.', 55, 5],
    ['Witch Trial', 2, 'Each burns a random card. Deal its cost to owner.', 4],
    ['Hexed Ad Break', 1, 'Draw one. A unit heals 2. Other cards hit for 2.', 19]
  ], [
    ['Pay Cut', 2, 'All foes lose 1 ATK, min 1. Draw.', 17],
    ['Hostile Takeover', 3, 'Copy their front unit or draw two.', 31],
    ['Tax Season', 2, 'Audit 3 receipts. Best score hits for 4.', 16, 4],
    ['Stock Split', 2, 'Clone your front at half HP. No room? Draw.', 43],
    ['Golden Parachute', 2, 'Return a unit to hand. Heal 5 or 2 if alone.', 56]
  ], [
    ['Toxic Hug', 1, 'Deal 2 to each player. Draw one.', 34],
    ['Spare Parts', 2, 'All your units gain 2 HP. Alone? Call a 2/2.', 15],
    ['Short Circuit', 3, 'Repeat 3 sparks in order. Prize: 6 damage.', 20, 6],
    ['Reanimation', 3, 'Revive your last fallen unit or call a 3/3.', 47],
    ['Meltdown', 3, 'Hit all rival units for 3. You take 1.', 8]
  ], [
    ['Reroll the Universe', 2, 'Reroll every unit to 1–6 ATK and HP. Draw.', 9],
    ['Bingo Night', 2, 'Reveal a card. Odd hits for 3, even heals 3.', 14],
    ['The Floor Is Lava', 3, 'Cross three tiles. Most loot hits for 6.', 20, 6],
    ['Cowboy Duel', 2, 'Draw one each. Higher cost hits for 4.', 39],
    ['Delete a Card', 2, 'Burn their top card. Deal its cost as damage.', 18]
  ]
]
houseCards.forEach((spread,theme)=>spread.forEach(([name,cost,effect,art,stakes])=>{
  cards.push({name,cost,effect,art,theme,stakes,atk:0,hp:0,type:stakes?'Reality':'Actions'})
}))

// Two Reality Breakers that exist on the design sheet but were missing from the build.
// They are appended after the house spread so every existing card id keeps its meaning.
cards.push({name:'Dance or Die',cost:3,art:9,type:'Reality',stakes:5,theme:-1,atk:0,hp:0,
  effect:'Keep the beat for twelve bars. High score hits for 5.'})
cards.push({name:'Suddenly Chess',cost:3,art:20,type:'Reality',stakes:5,theme:-1,atk:0,hp:0,
  effect:'Pawn duel on a nine-square board. Most captures hits for 5.'})

// Three more cards per house, built from that house's own props and gimmicks.
// Ids start at 97 so every existing card id keeps its meaning.
const houseExtras=[
  [['Pinfall',2,'Stun their front and hit for 3. Empty? Hit face.',5],
   ['Mask Sale',1,'Draw one. Three units? Heal 2.',21],
   ['Ring Ropes',2,'Your front gains +2 ATK for good.',37]],
  [['Ball Gag',1,'Rival front loses 2 ATK, min 1.',15],
   ['Dungeon Key',2,'Alone? Call a 2/3 guard.',22],
   ['Cane Strike',1,'Hit a rival unit for 1 and draw one.',22]],
  [['Petri Dish',1,'Call a 1/2 spore.',23],
   ['Growth Serum',2,'Double your front HP, up to 12.',34],
   ['Containment Breach',3,'Hit all rival units for 2. You take 1.',30]],
  [['Black Cat',1,'Call a 1/2 cat.',26],
   ['Coven Circle',2,'Heal 2 for each ally you control.',2],
   ['Moon Eye',3,'Stun the rival front. Draw one.',55]],
  [['Severance Package',2,'Kill weakest foe. Empty? Hit face for 2.',17],
   ['Hostile Bid',1,'Draw one. Rival loses 1 energy.',31],
   ['Board Meeting',3,'All your units gain +1 ATK and +1 HP.',16]],
  [['IV Drip',1,'Heal your front 2 and draw one.',34],
   ['Overclock',2,'Front gains +3 ATK and decays 1 HP a turn.',20],
   ['Specimen Jar',2,'Call a 2/2 specimen.',47]],
  [['Quickdraw',1,'Hit front for 2. Empty? Hit face for 2.',39],
   ['Wanted Poster',2,'Rival front takes +2 damage this turn.',14],
   ['Sandstorm',3,'Hit all rival units for 1. Heal yours 1.',18]]
]
houseExtras.forEach((rows,theme)=>rows.forEach(([name,cost,effect,art])=>{
  cards.push({name,cost,effect,art,theme,atk:0,hp:0,type:'Actions'})
}))

// Reuse matching cards first. Only this encounter has the borrowed spread.
// A mulligan restores the five displaced cards to the player's draw pile.
function houseHand(pool,boss){
  const hand=boss>=7?coldSpread(boss):houseCards[boss].map((_,i)=>60+5*boss+i)
  m.reserve=[]
  for(const id of hand){
    let index=pool.indexOf(id)
    if(index<0)index=pool.findIndex(c=>!cards[c].atk&&!hand.includes(c))
    if(index<0)index=pool.findIndex(c=>!hand.includes(c))
    m.reserve.push(...pool.splice(index,1))
  }
  return hand
}

function bossDeck(boss){
  if(boss>=7)return coldDeck(boss)
  // 18 fighters, eight different house cards, a second signature show
  // and three tactics. The rival never looks at the player's deck.
  const cast=[
    [21,25,37,45,58,3,52,0,1],
    [22,33,41,50,54,2,52,1,4],
    [23,30,34,38,48,52,1,3,4],
    [24,26,42,55,57,52,1,2,3],
    [31,49,50,59,52,2,54,1,3],
    [34,35,44,47,53,52,2,4,0],
    [27,32,39,40,56,52,2,1,0]
  ][boss]
  const hand=houseCards[boss].map((_,i)=>60+boss*5+i)
  const props=houseExtras[boss].map((_,i)=>97+boss*3+i)
  const tactics=[[60,95,12],[97,8,15],[105,10,14],[89,13,95],
                 [109,16,96],[89,15,10],[115,11,20]][boss]
  return [...cast,...cast,...hand,...props,hand[2],...tactics]
}

function resolveTheme(id,p,q){
  if(cards[id].cold)return coldAction(id,p,q)
  const f=p.u[0],r=q.u[0],atk=u=>u.atk??cards[u.id].atk
  const spawn=(card,attack,hp)=>{
    if(p.u.length<3)p.u.push({id:card,atk:attack,hp,ready:false,token:true})
  }
  const burn=(owner,index)=>{
    if(!owner.h.length)return
    const [card]=owner.h.splice(index,1)
    owner.bin.push(card)
    hit(owner,cards[card].cost)
  }
  const look=owner=>cards[owner.deck.at(-1)]?.cost||0
  m.note=cards[id].name
  switch(id){
    case 60:hit(r||q,r?5:3);q.u.slice(1).forEach(u=>hit(u,1));break
    case 61:
      if(f&&r)[f.atk,r.atk]=[atk(r),atk(f)]
      else draw(p)
      break
    case 63:
      if(p.u.length===3)draw(p)
      else {spawn(21,2,2);spawn(37,2,2)}
      break
    case 64:
      if(f&&r){
        for(let n=0;n<2&&f.hp>0&&r.hp>0;n++){
          hit(f,power(r));hit(r,power(f))
        }
      }else draw(p)
      break
    case 65:
      if(r)r.markedUntil=m.t+1
      else draw(p)
      break
    case 66:
      if(f)[f.atk,f.hp]=[Math.min(12,f.hp),atk(f)]
      else draw(p)
      break
    case 68:
      if(f)f.hp+=3
      else spawn(22,2,3)
      break
    case 69:
      if(p.u.length===3)draw(p)
      else {spawn(22,3,2);spawn(33,2,3)}
      break
    case 70:
      if(p.u.length<2)draw(p)
      else {
        const [other]=p.u.splice(1,1)
        f.hp+=other.hp
        f.atk=Math.min(12,atk(f)+atk(other))
        if(!other.token)p.bin.push(other.id)
      }
      break
    case 71:
      if(p.u.length<3)spawn([23,30,34][rand(3)],3+rand(3),2+rand(3))
      else draw(p)
      break
    case 73:
      if(f){f.atk=Math.min(12,2*atk(f));f.decay=true}
      else draw(p)
      break
    case 74:{
      const boost=rand(2)
      for(const u of [...p.u,...q.u]){
        if(boost)u.atk=Math.min(12,atk(u)+2)
        else u.hp-=2
      }
      m.note=boost?'Lab accident! All units +2 ATK.':'Lab accident! All units −2 HP.'
      draw(p)
      break
    }
    case 75:q.tax=(q.tax||0)+1;draw(p);break
    case 76:
      if(p.u.length<3)spawn([0,1,2,24,43,55][rand(6)],4+rand(3),3)
      else hit(p,-3)
      break
    case 78:burn(p,rand(p.h.length));burn(q,rand(q.h.length));break
    case 79:{
      const unit=cards[p.deck.at(-1)]?.atk
      draw(p);hit(unit?p:q,unit?-2:2);break
    }
    case 80:{
      for(const u of q.u)u.atk=Math.max(1,atk(u)-1)
      draw(p);break
    }
    case 81:
      if(r&&p.u.length<3)spawn(r.id,atk(r),r.hp)
      else {draw(p);draw(p)}
      break
    case 83:
      if(f&&p.u.length<3)spawn(f.id,atk(f),Math.ceil(f.hp/2))
      else draw(p)
      break
    case 84:
      if(f){
        p.u.shift()
        if(!f.token)p.h.push(f.id)
      }
      hit(p,f?-5:-2);break
    case 85:hit(p,2);hit(q,2);draw(p);break
    case 86:
      if(f)p.u.forEach(u=>u.hp+=2)
      else spawn(34,2,2)
      break
    case 88:{
      const index=p.bin.findLastIndex(c=>cards[c].atk)
      if(p.u.length===3)draw(p)
      else if(index>=0){
        const [card]=p.bin.splice(index,1)
        p.u.push({id:card,hp:cards[card].hp,ready:false})
      }else spawn(47,3,3)
      break
    }
    case 89:q.u.forEach(u=>hit(u,3));hit(p,1);break
    case 90:
      for(const u of [...p.u,...q.u]){u.hp=rand(6)+1;u.atk=rand(6)+1}
      draw(p);break
    case 91:{
      const n=look(p)
      draw(p);hit(n%2?q:p,n%2?3:-3)
      m.note='Bingo! Rolled '+n
      break
    }
    case 93:{
      const a=look(p),b=look(q)
      draw(p);draw(q)
      if(a!==b)hit(a>b?q:p,4)
      m.note='Quick draw! '+a+' vs '+b
      break
    }
    case 94:
      if(q.deck.length){hit(q,look(q));q.bin.push(q.deck.pop())}
      else draw(q)
      break
    case 97:if(r){hit(r,3);r.stun=true}else hit(q,3);break
    case 98:draw(p);if(p.u.length===3)hit(p,-2);break
    case 99:if(f)f.atk=atk(f)+2;else draw(p);break
    case 100:if(r)r.atk=Math.max(1,atk(r)-2);else draw(p);break
    case 101:if(!p.u.length)spawn(22,2,3);else draw(p);break
    case 102:if(r){hit(r,1)}draw(p);break
    case 103:spawn(35,1,2);break
    case 104:if(f)f.hp=Math.min(12,f.hp*2);else draw(p);break
    case 105:q.u.forEach(u=>hit(u,2));hit(p,1);break
    case 106:spawn(36,1,2);break
    case 107:hit(p,-2*p.u.length);break
    case 108:if(r)r.stun=true;draw(p);break
    case 109:{
      const weak=q.u.reduce((a,b)=>!a||b.hp<a.hp?b:a,null)
      if(weak)hit(weak,weak.hp);else hit(q,2)
      break
    }
    case 110:draw(p);q.tax=(q.tax||0)+1;break
    case 111:p.u.forEach(u=>{u.atk=atk(u)+1;u.hp+=1});break
    case 112:if(f)hit(f,-2);draw(p);break
    case 113:if(f){f.atk=atk(f)+3;f.decay=true}else draw(p);break
    case 114:spawn(47,2,2);break
    case 115:if(r)hit(r,2);else hit(q,2);break
    case 116:if(r)r.markedUntil=m.t+1;else draw(p);break
    case 117:q.u.forEach(u=>hit(u,1));p.u.forEach(u=>{u.hp+=1});break
  }
}
// All challenge inputs are indices 0..2. Opponent choices and random outcomes
// are committed before rendering so saves cannot reroll a bad offer.
const dates=[
  [55,'Lover Boy','I collect terrible pickup lines.',
   'Is that a mirror? I see us together.','So, what do you do?','I brought a spreadsheet.'],
  [31,'Big Tony','No work talk. I miss my ma’s kitchen.',
   'Let’s make pasta from scratch.','Let’s merge our companies.','Let’s skip dinner.'],
  [58,'Thunder Thighs','I hate the gym. I just work there.',
   'Movie night on my couch?','Let me spot you.','Three more reps!'],
  [1,'Captain Beef','Dry land makes me seasick.',
   'Dinner on a ferry?','Try the desert buffet.','Walk me home?'],
  [43,'Big Al','One more moustache joke and I’m out.',
   'Your eyes are gorgeous.','Nice caterpillar.','Does it come off?'],
  [30,'Lab Partner','We can share anything except my data.',
   'Half my fries for a kiss?','Give me your password.','Let me see the results.'],
  [25,'The Champ','No cameras. Just once, no cameras.',
   'I know a quiet diner.','Wave to my followers.','One selfie for my ex?'],
  [32,'Sun King','My skin has taken enough sun.',
   'Midnight picnic?','Poolside brunch?','Catch a tan?'],
  [49,'Oil Baron','Nothing turns me on like public transit.',
   'Meet me on the night bus.','I rented a limo.','We could walk.']
]
const receipts=[
  ['Anvil insurance','Safety is deductible.','Expense'],
  ['A yacht for the CFO','Personal luxuries are taxable.','Tax'],
  ['Diamond stapler','Luxury office supplies are taxable.','Tax'],
  ['One haunted ledger','Paranormal assets require review.','Audit'],
  ['A sandwich for payroll','Staff meals are deductible.','Expense'],
  ['One imaginary intern','Fictional employees require review.','Audit'],
  ['Neon exit sign','Safety is deductible.','Expense'],
  ['Champagne hot tub','Personal luxuries are taxable.','Tax'],
  ['Unexplained slime','Unknown substances require review.','Audit']
]
const wires=['Rose','Gold','Blue']
function enterTheme(g){
  g.rounds=[]
  const cast=mix(dates),bills=mix(receipts)
  const pattern=Array.from({length:3},()=>rand(3))
  for(let n=0;n<3;n++){
    const r={face:cards[g.id].art}
    switch(g.id){
      case 62:
        r.face=37
        r.title='Three spins. Bet on a mask.'
        r.choices=['Red ×1','Gold ×2','Blue ×4']
        r.hint='Six slots. Red 3 / Gold 2 / Blue 1.'
        r.slot=[0,0,0,1,1,2][rand(6)]
        r.cpu=rand(3)
        break
      case 67:
        r.face=22
        r.title='Closest to 13 without going over.'
        r.hint='Start at 5. Take a die or two, or lock your total.'
        r.choices=['One die','Two dice','Bank']
        r.dice=Array.from({length:4},()=>1+rand(6))
        if(!n)g.a=g.b=5
        break
      case 72:{
        const bases=['A','C','T','G'],pair={A:'T',T:'A',C:'G',G:'C'}
        const code=Array.from({length:3+n},()=>bases[rand(4)])
        const right=code.map(c=>pair[c])
        const wrong=[...right],bad=[...right]
        wrong[0]=code[0];bad[n+1]=code[n+1]
        r.face=30;r.title='Pair the strand '+code.join(' ')
        r.hint='A pairs with T. C pairs with G. Read left to right.'
        r.choices=mix([right,wrong,bad].map(arr=>arr.join(' ')))
        r.right=r.choices.indexOf(right.join(' '))
        r.cpu=rand(3)>0?r.right:(r.right+1)%3
        break
      }
      case 77:{
        const [face,name,line,answer,...rest]=cast[n]
        r.face=face;r.title=name;r.hint='“'+line+'”'
        r.choices=mix([answer,...rest])
        r.right=r.choices.indexOf(answer)
        r.cpu=rand(2)?r.right:(r.right+1)%3
        break
      }
      case 82:{
        const [bill,rule,answer]=bills[n]
        r.face=50;r.title=bill;r.hint=rule
        r.choices=['Expense','Tax','Audit']
        r.right=r.choices.indexOf(answer)
        r.cpu=rand(3)>0?r.right:(r.right+1)%3
        break
      }
      case 87:
        r.face=34;r.title='Rewire the panel from memory.'
        r.hint=n?'Spark '+(n+1)+' of 3. What was next?':'Memorize: '+pattern.map(i=>wires[i]).join(' → ')
        r.choices=wires
        r.right=pattern[n]
        r.cpu=rand(4)?r.right:(r.right+1)%3
        break
      case 92:
        r.face=39;r.title='Pick a stepping stone.'
        r.hint='Cracked tiles collapse. Banked loot stays safe.'
        r.choices=['1 • Safe','3 • 50%','5 • 33%']
        r.tiles=[1,rand(2)?3:0,rand(3)?0:5]
        r.cpu=rand(3)
        break
    }
    g.rounds.push(r)
  }
}
function stepTheme(g,i){
  const r=g.rounds[g.n]
  if(g.id===62){
    const payout=[1,2,4][r.slot]
    if(i===r.slot)g.a+=payout
    if(r.cpu===r.slot)g.b+=payout
    g.msg='Wheel: '+r.choices[r.slot]+' / Rival: '+r.choices[r.cpu]
  }else if(g.id===67){
    function total(score,choice,dice){
      const sum=score+(choice===2?0:dice[0]+(choice?dice[1]:0))
      return sum>13?0:sum
    }
    if(!g.banked)g.a=total(g.a,i,r.dice)
    if(!g.held)g.b=total(g.b,g.b>=10?2:g.b<7?1:0,r.dice.slice(2))
    g.banked=g.banked||i===2||!g.a||g.a===13
    g.held=g.held||!g.b||g.b>=10
    g.msg='You '+(g.a?g.a:'bust')+' / Rival '+(g.b?g.b:'bust')
    if(g.banked&&g.held)return true
  }else if(g.id===92){
    g.a+=r.tiles[i];g.b+=r.tiles[r.cpu]
    g.msg=(r.tiles[i]?'Safe +'+r.tiles[i]:'Splash!')+' / Rival +'+r.tiles[r.cpu]
  }else{
    const ok=i===r.right
    g.a+=Number(ok)
    g.b+=Number(r.cpu===r.right)
    g.msg=g.id===77?r.title+(ok?' wants a second date.':' has blocked you.'):
      (ok?'Correct!':'Missed!')+' Rival '+(r.cpu===r.right?'scored.':'missed.')
  }
  return ++g.n===3
}
function renderThemeMode(g,go){
  const r=g.rounds[g.n]
  const print=(x,y,w,h,text)=>{
    sprite('scrap',x,y,w,h)
    box(x+6,y+1,w-12,h-2,'crt',text).style.cssText+=';color:#251422;font:italic 12px Impact'
  }
  const art=(id,x,y,size,tilt=0)=>{
    const a=sprite(illustration(id),x,y,size,size)
    a.style.cssText+=';outline:2px solid #1c1018;transform:rotate('+tilt+'deg)'
  }
  const option=(i,x,y,w,h,gold=false)=>{
    const b=plank(x,y,w,h,r.choices[i],()=>go(i),gold)
    b.style.fontSize=r.choices[i].length>18?'10px':'13px'
    // A 5deg tilt on a wide plaque grows its visual height by ~25px and makes
    // stacked choices collide. Keep a hand-made lean, drop the amplitude.
    b.style.transform='rotate(-1.2deg)'
    return b
  }
  if(g.id===77){
    art(r.face,168,128,121,-4)
    print(161,244,140,32,r.title)
    paper(303,123,166,49,r.hint)
    r.choices.forEach((_,i)=>option(i,301,176+45*i,171,39,i===0))
    return
  }
  if(g.id===82){
    art(50,166,124,84,-3)
    print(255,124,211,36,r.title)
    paper(256,161,210,49,r.hint)
    r.choices.forEach((_,i)=>option(i,164+i*104,235,99,47,i===2))
    return
  }
  const face=atlas['card'+g.id]?g.id:r.face
  art(face,167,124,77,-3)
  print(249,121,220,37,r.title)
  paper(249,160,220,44,r.hint)
  if(g.id===67&&g.banked){
    plank(177,226,280,44,'Banked! Watch rival roll',()=>go(2),true)
  }else if(g.id===72){
    r.choices.forEach((_,i)=>{
      const b=option(i,179,200+40*i,279,32,i===1)
      b.style.font='bold 15px/1 Consolas, "Courier New", monospace'
      b.style.transform='none'
    })
  }else{
    const icons={
      62:[21,25,37],67:[null,null,17],87:[8,20,19]
    }[g.id]
    r.choices.forEach((_,i)=>{
      if(g.id===92)sprite('stone'+i,174+103*i,211,83,56)
      else if(g.id===67&&i===0)sprite('die3',190,215,51,51)
      else if(g.id===67&&i===1){
        sprite('die2',276,213,42,42).style.transform='rotate(-9deg)'
        sprite('die4',317,226,42,42).style.transform='rotate(9deg)'
      }else art(icons[i],189+103*i,215,53,(i-1)*4)
      const b=option(i,164+103*i,272,100,31,i===1)
      if(g.id===87||g.id===62)b.style.filter=['none','none','hue-rotate(-125deg)'][i]
    })
  }
}


// Guest fighters are tokens and never enter either collection.
function houseTable(boss){
  const [first,second,enemy]=[
    [21,37,25],[22,33,41],[30,23,34],[24,55,26],
    [31,49,50],[34,47,44],[39,27,32],
    [59,27,49],[22,54,50],[56,28,34],[21,33,22]
  ][boss]
  const guest=(id,atk,hp)=>({id,atk,hp,token:true,ready:false})
  m.p[0].u=[guest(first,4,5),guest(second,4,5)]
  m.p[1].u=[guest(enemy,3,3)]
}
