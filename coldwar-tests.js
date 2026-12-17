// node coldwar-tests.js      Exercise DLC using the same classic-script order as the game.
// node coldwar-tests.js --base   Sanity check the harness against the original three houses.
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const base = process.argv.includes('--base')
const files = ['game', 'themes', 'art', 'ui']
if (!base) files.push('coldwar')
function element(tagName) {
  return {
    tagName, style: { cssText: '', setProperty(k,v){ this[k]=v } }, dataset:{},
    classList:{add(){},remove(){},toggle(){}},children:[],
    setAttribute(k,v){this[k]=v},addEventListener(){},
    append(...nodes){this.children.push(...nodes);this.lastChild=nodes.at(-1)},
    appendChild(n){this.append(n);return n},
    replaceChildren(...nodes){this.children=nodes},querySelectorAll(){return this.children}
  }
}
const stage = element('main')
const context = vm.createContext({
  console, assert, base, innerWidth:1280, innerHeight:720,
  document:{querySelector:()=>stage,createElement:element,body:element('body'),addEventListener(){}},
  localStorage:{}, setTimeout:()=>1, clearTimeout(){}, setInterval:()=>1,clearInterval(){},
  addEventListener(){}, requestAnimationFrame:()=>1
})
context.window=context
for (const f of files) {
  const filename=path.join(__dirname,f+'.js')
  vm.runInContext(fs.readFileSync(filename,'utf8'),context,{filename})
}
vm.runInContext('('+suite.toString()+')()',context,{filename:'ColdWar regression',timeout:30000})

function suite(){
  const state=()=>JSON.stringify(m)
  const sorted=a=>[...a].sort((a,b)=>a-b)
  const inventory=p=>sorted([...p.deck,...p.h,...p.bin,...p.u.filter(u=>!u.token).map(u=>u.id)])
  function validDeck(ids){
    assert.equal(ids.length,30)
    for(const id of ids){
      assert(Number.isInteger(id)&&cards[id], 'unknown card '+id)
      assert(ids.filter(x=>x===id).length<=2,'too many copies of '+id)
    }
  }
  function finish(path,step){
    for(;step<12&&m.phase==='game';step++)act(Math.floor(path/3**(step%3))%3)
    assert.equal(m.phase,'score','challenge stalled on path '+path)
    assert(Number.isFinite(m.g.a)&&Number.isFinite(m.g.b))
    const after=state()
    act(0)
    assert.equal(state(),after,'score applied twice')
    return after
  }
  assert(cards.length>=(base?118:138))
  const starterBefore=JSON.stringify(starter)
  const titles=new Set()
  for(let index=0;index<(base?3:4);index++){
    const bossId=(base?0:7)+index
    const spread=Array.from({length:5},(_,i)=>(base?60:118)+index*5+i)
    const key=spread[2]
    assert(names[bossId]&&names.indexOf(names[bossId])===bossId)
    for(const id of spread){
      const c=cards[id]
      assert(c.name&&c.effect&&!titles.has(c.name),'missing/duplicate card '+id)
      titles.add(c.name)
      assert.equal(c.theme,bossId)
      assert.equal(breaker(id),id===key)
    }
    for(let seed=1;seed<=16;seed++){
      start(starter,bossId,seed)
      assert.equal(m.phase,'deal')
      assert.equal(m.boss,bossId)
      assert.deepEqual(m.p[0].h,spread)
      for(const p of m.p){
        assert.equal(p.h.length,5)
        assert.equal(p.deck.length,25)
        validDeck(inventory(p))
        assert(p.u.length<=3&&p.u.every(u=>cards[u.id]&&u.hp>0))
      }
      const rival=inventory(m.p[1])
      assert(rival.includes(key),'missing rival signature')
      const opening=state()
      start(starter,bossId,seed)
      assert.equal(state(),opening,'opening changed with identical seed')
      mulligan()
      assert.deepEqual(inventory(m.p[0]),sorted(starter))
      const swapped=state()
      mulligan()
      assert.equal(state(),swapped)
      for(const [slot,id] of spread.entries()){
        m=JSON.parse(opening)
        m.phase='play'
        m.p[0].e=6
        assert(legal(id),'unplayable '+cards[id].name)
        play(slot,0)
        assert(m.p[0].bin.includes(id),'card did not resolve '+id)
        assert(m.p.every(p=>p.h.length<=8&&p.u.length<=3&&p.e>=0&&p.e<=6))
        if(id!==key)continue
        assert.equal(m.phase,'reveal')
        assert.equal(m.g.id,key)
        const reveal=state()
        for(let path=0;path<27;path++){
          m=JSON.parse(reveal)
          m.phase='game'
          act(path%3)
          const snapshot=state()
          const expected=finish(path,1)
          m=JSON.parse(snapshot)
          assert.equal(finish(path,1),expected,'resume changed path '+path)
          assert.equal(m.t,0)
          assert.deepEqual(m.g.delta,m.p.map(p=>p.hp-30))
        }
      }
    }
    console.log('PASS',names[bossId],spread.join(', '),cards[key].name)
  }
  assert.equal(JSON.stringify(starter),starterBefore)
  console.log(base?'Base harness passed':'ColdWar passed','All seeded paths passed')
}
