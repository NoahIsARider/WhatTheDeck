// Run from the project directory with "node tests.js". No browser or dependencies required.
// The shipped files are classic scripts; load them in the same lexical scope, in index order.
const fs = require('node:fs')
const scripts = ['game.js', 'themes.js']
const source = scripts.map(file => fs.readFileSync(file, 'utf8')).join('\n;\n')
new Function('assert', source + '\n;(' + runSuite.toString() + ')()')(require('node:assert/strict'))

function runSuite() {
  const checks = []
  const failures = []
  const modes = new Set()
  assert(cards.length >= 118, 'Expected all core and campaign cards')
  const modules = cards.flatMap((card,i)=>card.type==='Reality'?[i]:[])
  const shows = { player: 0, rival: 0 }
  check('Every house fields its three prop cards; both new shows are in the starter', () => {
    for(let boss=0;boss<7;boss++){
      const list=bossDeck(boss)
      for(let i=0;i<3;i++)assert(list.includes(97+3*boss+i))
    }
    assert(starter.includes(95)&&starter.includes(96))
    assert.equal(modules.length,14)
  })

  function check(name, fn) {
    try {
      fn()
      checks.push(name)
      console.log('PASS', name)
    } catch (e) {
      failures.push(name)
      console.error('FAIL', name, e.stack)
    }
  }

  function fresh(seed = 1, boss = -1) {
    start(starter, boss, seed)
    m.phase = 'play'
    return m.p
  }

  function unit(id, ready = true) {
    return { id, hp: cards[id].hp, ready }
  }

  function freeze() {
    return JSON.stringify(m)
  }

  function unchanged(fn) {
    const before = freeze()
    fn()
    assert.equal(freeze(), before)
  }

  function inventory(p) {
    return [...p.h, ...p.deck, ...p.bin, ...p.u.filter(u => !u.token).map(u => u.id)]
  }

  function counts(ids) {
    const table = new Map()
    ids.forEach(id => table.set(id, (table.get(id) || 0) + 1))
    return table
  }

  check('Opening hands, start energy, valid decks and copy limits for all eight rivals', () => {
    assert.equal(new Set(cards.map(c => c.name)).size, cards.length)
    for (let boss = -1; boss < 7; boss++) {
      start(starter, boss, 91)
      assert.equal(m.phase, 'deal')
      for (const p of m.p) {
        assert.deepEqual([p.hp, p.h.length, p.deck.length, p.e], [30, 5, 25, 3])
        for (const [id, n] of counts(inventory(p))) {
          assert(cards[id] && n <= 2, 'boss ' + boss + ', card ' + id + ', copies ' + n)
        }
      }
    }
  })

  check('Exactly one mulligan restores the starting card pool, including borrowed boss hands', () => {
    for (let boss = -1; boss < 7; boss++) {
      const deck = [...starter, 25, 26, 27]
      const expected = counts(deck)
      start(deck, boss, 29)
      if (boss >= 0) {
        assert.deepEqual(m.p[0].h, [0, 1, 2, 3, 4].map(n => 60 + 5 * boss + n))
      }
      mulligan()
      assert.equal(m.phase, 'play')
      assert.equal(m.p[0].h.length, 5)
      assert.deepEqual(counts(inventory(m.p[0])), expected)
      unchanged(() => mulligan())
    }
  })

  check('Energy refills and caps, first draw skipped, eight-card limit and overflow', () => {
    const [p, q] = fresh()
    assert.equal(p.h.length, 5)
    end()
    assert.equal(q.h.length, 6)
    for (let i = 2; i <= 12; i++) {
      end()
      assert.equal(m.p[i % 2].e, Math.min(3 + Math.floor(i / 2), 6))
    }
    assert.equal(p.h.length, 8)
    assert.equal(p.bin.length, 3)
  })

  check('No overspending, fourth unit or illegal target; opening units wait, Rush attacks once', () => {
    const [p, q] = fresh()
    p.h = [2, 5, 0, 21]
    unchanged(() => play(0))
    unchanged(() => play(1, 0))
    play(2)
    assert.equal(p.u[0].ready, false)
    unchanged(() => attack(0, -1))
    play(2)
    assert.equal(p.u[1].ready, true)
    q.u.push(unit(0))
    unchanged(() => attack(1, -1))
    attack(1, 0)
    assert.equal(q.u[0].hp, 2)
    assert.equal(p.u.length, 1)
    p.u.push(unit(0), unit(0))
    p.e = 6
    p.h = [0]
    unchanged(() => play(0))
    q.u = []
    attack(1, -1)
    assert.equal(q.hp, 27)
    unchanged(() => attack(1, -1))
  })

  check('Invalid card index cannot crash or mutate state', () => {
    fresh()
    unchanged(() => play(99, 0))
  })

  check('Death draws, escalating fatigue through Opposite Day, simultaneous lethal', () => {
    const [p, q] = fresh()
    p.deck = []
    m.until[14] = 2
    draw(p)
    draw(p)
    assert.equal(p.hp, 27)
    p.u = [unit(3)]
    q.u = [unit(3)]
    q.deck = []
    p.hp = 2
    q.hp = 1
    m.until[14] = 0
    p.u[0].hp = q.u[0].hp = 1
    attack(0, 0)
    assert.equal(m.phase, 'over')
    assert.equal(m.result, 0)
  })

  check('Full round 30 is terminal and scores by HP', () => {
    for (const outcome of [-1, 0, 1]) {
      const [p, q] = fresh()
      m.t = 59
      p.hp = 20 + outcome
      q.hp = 20
      end()
      assert.equal(m.phase, 'over')
      assert.equal(m.result, outcome)
    }
  })

  check('Counter burns a paid switch, and reserved counters expire on the owner’s turn', () => {
    let [p, q] = fresh()
    p.h = [8]
    play(0)
    end()
    q.h = [9]
    play(0)
    assert.equal(q.e, 0)
    assert.equal(m.t, 2)
    assert.equal(m.phase, 'play')
    assert(!m.g)
    assert(!p.block)
    ;[p] = fresh()
    p.h = [8]
    play(0)
    end()
    end()
    assert(!p.block)
  })

  check('Cooldown blocks both intervening turns, restores eligibility on the next turn', () => {
    const [p] = fresh()
    p.h = [9]
    play(0)
    assert.equal(m.phase, 'reveal')
    assert.equal(p.e, 0)
    assert.equal(p.bin.at(-1), 9)
    m.phase = 'game'
    act(2)
    assert.equal(m.phase, 'score')
    end()
    assert(!legal(9))
    end()
    assert(!legal(9))
    end()
    assert(legal(9))
  })

  check('Stat conversion, inflation and reversal expire after a full round', () => {
    const [p] = fresh()
    m.until[14] = m.until[15] = m.until[17] = 2
    p.hp = 20
    hit(p, 3)
    assert.equal(p.hp, 23)
    assert.equal(cost(5), 2)
    assert.equal(cost(0), 2)
    assert.equal(power(unit(0)), 1)
    end()
    assert(active(14))
    end()
    assert.equal(power(unit(0)), 3)
    assert.equal(cost(5), 1)
    hit(p, 3)
    assert.equal(p.hp, 20)
  })

  check('Dice and match bonuses use board state; illegal Match-3 swaps are free', () => {
    const [p] = fresh()
    p.u = [unit(0), unit(0)]
    challenge(9)
    assert.equal(m.g.left, 2)
    p.u[0].ready = false
    challenge(9)
    assert.equal(m.g.left, 1)
    challenge(10)
    m.phase = 'game'
    assert.deepEqual(m.g.x, m.g.y)
    assert.equal(m.g.shuffle, true)
    assert.equal(runs(m.g.x).size, 0)
    assert(moves(m.g.x).length > 0)
    const x = [...m.g.x]
    act(0)
    act(35)
    assert.deepEqual(m.g.x, x)
    assert.equal(m.g.n, 0)
    act(36)
    assert.equal(m.g.shuffle, false)
    assert(moves(m.g.x).length > 0)
  })

  check('RPS reaches the five-round cap on ties and deals no damage', () => {
    fresh()
    challenge(12)
    m.phase = 'game'
    for (let i = 0; i < 5; i++) act(m.g.next)
    assert.equal(m.phase, 'score')
    assert.deepEqual(m.g.delta, [0, 0])
  })

  check('Dance or Die clears twelve bars and only the winner deals stakes', () => {
    fresh()
    challenge(95)
    m.phase = 'game'
    assert.equal(m.g.seq.length, 12)
    const rivalHp = m.p[1].hp
    for (let i = 0; i < 12; i++) act(m.g.seq[m.g.n])
    assert.equal(m.phase, 'score')
    assert.equal(m.g.a, 12)
    assert.equal(m.g.b, 0)
    assert.equal(m.p[1].hp, rivalHp - 5)
    unchanged(() => act(m.g.seq[0]))
  })

  check('Suddenly Chess rejects illegal moves and advances one ply per legal move', () => {
    fresh()
    challenge(96)
    m.phase = 'game'
    assert.equal(m.g.bd.filter(v => v === -1).length, 3)
    assert.equal(m.g.bd.filter(v => v === 1).length, 3)
    const before = [...m.g.bd]
    act(0)
    assert.equal(m.g.sel, null)
    act(88)
    assert.deepEqual(m.g.bd, before)
    assert.equal(m.g.n, 0)
    act(6)
    assert.equal(m.g.sel, 6)
    act(7 * 9 + 3)
    assert.equal(m.g.n, 1)
    assert(m.g.bd[3] === -1 || m.g.bd[3] === 1)
    assert.equal(chessMoves(m.g.bd, -1).every(([f, t]) => m.g.bd[f] === -1), true)
  })

  check('Suddenly Chess settles immediately if the last reply blocks the player', () => {
    fresh()
    challenge(96)
    m.phase='game'
    for(const [from,to] of [[6,3],[7,4],[8,5]])act((from+1)*9+to)
    assert.equal(chessMoves(m.g.bd,-1).length,0)
    assert.equal(m.phase,'score')
    unchanged(()=>act(5))
  })

  check('Every house extra card resolves without crashing and changes the board', () => {
    for (let id = 97; id < cards.length; id++) {
      fresh(7, 2)
      m.phase = 'play'
      const [p, q] = m.p
      p.e = 6
      p.u = [{ id: 21, atk: 3, hp: 4, ready: true }]
      q.u = [{ id: 23, atk: 2, hp: 3, ready: true }, { id: 24, atk: 1, hp: 2, ready: true }]
      const before = JSON.stringify({ p: p.u, q: q.u, hp: [p.hp, q.hp], h: p.h.length, tax: q.tax || 0 })
      p.h = [id]
      play(0, 0)
      const after = JSON.stringify({ p: p.u, q: q.u, hp: [p.hp, q.hp], h: p.h.length, tax: q.tax || 0 })
      assert.notEqual(before, after, cards[id].name + ' did nothing')
    }
  })

  check('House extras apply their advertised effect', () => {
    const setup = id => {
      fresh(7, 2)
      m.phase = 'play'
      const [p, q] = m.p
      p.e = 6
      p.u = [{ id: 21, atk: 3, hp: 4, ready: true }]
      q.u = [{ id: 23, atk: 2, hp: 3, ready: true }, { id: 24, atk: 1, hp: 2, ready: true }]
      p.h = [id]
      return [p, q]
    }
    let [p, q] = setup(97)
    play(0, 0)
    assert.equal(q.u.length, 1, 'Pinfall should clear the 3 HP front')
    ;[p, q] = setup(109)
    play(0, 0)
    assert.equal(q.u.length, 1)
    assert.equal(q.u[0].hp, 3, 'Severance should delete the weakest unit')
    ;[p, q] = setup(105)
    play(0, 0)
    assert.equal(q.u[0].hp, 1)
    assert.equal(p.hp, 29, 'Containment Breach costs you 1 HP')
    ;[p, q] = setup(103)
    play(0, 0)
    assert.equal(p.u.length, 2)
    assert.equal(p.u[1].atk, 1)
    ;[p, q] = setup(111)
    play(0, 0)
    assert.equal(p.u[0].atk, 4)
    assert.equal(p.u[0].hp, 5)
    ;[p, q] = setup(116)
    play(0, 0)
    assert.equal(q.u[0].markedUntil, m.t + 1)
    ;[p, q] = setup(110)
    play(0, 0)
    assert.equal(q.tax, 1)
    ;[p, q] = setup(113)
    play(0, 0)
    assert.equal(p.u[0].atk, 6)
    assert.equal(p.u[0].decay, true)
  })

  check('Negotiation requires all three tokens before reveal', () => {
    fresh()
    challenge(13)
    m.phase = 'game'
    unchanged(() => act(4))
    act(0)
    act(3)
    assert.deepEqual(m.g.bets, [0, 0, 0])
    assert.equal(m.g.n, 0)
  })

  check('A completed challenge cannot deal its damage twice', () => {
    fresh(3)
    challenge(9)
    m.phase = 'game'
    act(2)
    assert.equal(m.phase, 'score')
    unchanged(() => act(2))
  })

  check('All cards are playable and have a defined transition with valid preconditions', () => {
    cards.forEach((c, id) => {
      const [p, q] = fresh(75)
      p.e = 6
      p.h = [id, 0, 1]
      q.u = [unit(0)]
      p.u = [unit(1), unit(2)]
      assert(legal(id), c.name)
      play(0, 0)
      assert.equal(m.log.at(-1), c.name)
      if (breaker(id)) assert.equal(m.phase, id === 20 ? 'choose' : 'reveal')
      else if (c.atk) assert.equal(p.u.at(-1).id, id)
      else assert(p.bin.includes(id))
      assert(p.e >= 0 && p.e <= 6 && p.u.length <= 3)
    })
  })

  {
    check('Token summons never duplicate cards; reviving consumes the original discard', () => {
      const [p] = fresh()
      p.h = [63, 88]
      p.e = 6
      play(0)
      assert.equal(p.u.length, 2)
      assert(p.u.every(u => u.token))
      p.u.forEach(u => { u.hp = 0 })
      clean()
      assert.deepEqual(p.bin, [63])
      p.bin.push(1, 3)
      play(0)
      assert.equal(p.u[0].id, 3)
      assert.deepEqual(p.bin, [63, 1, 88])
    })

    check('Agatha tax lasts one opposing turn; Warden mark expires on end', () => {
      const [p, q] = fresh()
      q.u = [unit(2)]
      p.h = [65, 75]
      play(0)
      hit(q.u[0], 1)
      assert.equal(q.u[0].hp, 3)
      play(0)
      end()
      assert.equal(q.e, 2)
      hit(q.u[0], 1)
      assert.equal(q.u[0].hp, 2)
      end()
      end()
      assert.equal(q.e, 4)
    })

    check('Prophet house rule rotation is Math, Inflation, Budget Cuts, Math', () => {
      fresh(11, 6)
      for (const id of [15, 17, 18, 15]) {
        assert.deepEqual([15, 17, 18].filter(active), [id])
        end()
        assert(active(id))
        end()
      }
    })

    check('Every three-choice path across seven themed challenges ends with the advertised stakes', () => {
      for (const id of modules.filter(n => n >= 60&&n<95)) {
        for (let seed = 1; seed <= 16; seed++) {
          for (let path = 0; path < 27; path++) {
            fresh(seed)
            challenge(id)
            m.phase = 'game'
            for (let n = 0; n < 3 && m.phase === 'game'; n++) {
              const round = m.g.rounds[m.g.n]
              assert.equal(new Set(round.choices).size, 3)
              assert(round.hint && round.title)
              if ('right' in round) assert(round.choices[round.right])
              const i = Math.floor(path / (3 ** n)) % 3
              act(id === 67 && m.g.banked ? 2 : i)
            }
            assert.equal(m.phase, 'score')
            const { a, b, delta } = m.g
            const stake = cards[id].stakes
            assert.deepEqual(delta, [a < b ? -stake : 0, a > b ? -stake : 0])
            unchanged(() => act(1))
          }
        }
      }
    })
  }

  function input() {
    const g = m.g
    if (g.id === 10) {
      const [a, b] = moves(g.x)[0]
      act(a)
      act(b)
    } else if (g.id === 9) act(2)
    else if (g.id === 95) act(g.seq[g.n])
    else if (g.id === 96) {
      const mv = chessMoves(g.bd, -1)
      act(mv.length ? (mv[0][0] + 1) * 9 + mv[0][1] : 0)
    }
    else if (g.id === 13) act(g.n === 3 ? 4 : g.n)
    else act(g.n % (g.id >= 60 ? 3 : 2))
  }

  function finishChallenge() {
    for (let n = 0; n < 12 && m.phase === 'game'; n++) input()
    assert.equal(m.phase, 'score', 'challenge ' + m.g.id)
    assert(m.g.delta.every(Number.isFinite))
  }

  check('All modules resolve after JSON save/resume and respect non-target battle state', () => {
    for (const id of modules) {
      fresh(145)
      challenge(id)
      m.phase = 'game'
      if (id === 9) act(0)
      else input()
      const snapshot = freeze()
      finishChallenge()
      const final = freeze()
      m = JSON.parse(snapshot)
      finishChallenge()
      assert.equal(freeze(), final, 'challenge ' + id + ' failed resume')
      const prev = JSON.parse(snapshot)
      assert.equal(m.t, prev.t)
      for (let i = 0; i < 2; i++) {
        const p = m.p[i], old = prev.p[i]
        assert.equal(p.hp - old.hp, m.g.delta[i])
        if (id <= 13) {
          assert.equal(p.e, old.e)
          assert.deepEqual(p.u, old.u)
          if (id !== 13) assert.deepEqual(p.deck, old.deck)
        }
      }
    }
  })

  function invariants(seed, deckSize) {
    for (const [side, p] of m.p.entries()) {
      assert(Number.isInteger(p.e) && p.e >= 0 && p.e <= 6)
      assert(Number.isInteger(p.hp) && p.hp <= 30)
      assert(p.h.length <= 8 && p.u.length <= 3)
      const pile = inventory(p)
      assert.equal(pile.length, side === 0 ? deckSize : 30, 'inventory at seed ' + seed + ', turn ' + m.t)
      assert(pile.every(id => cards[id]))
      for (const u of p.u) {
        assert(Number.isInteger(power(u)) && power(u) > 0, 'attack at seed ' + seed)
        assert(Number.isInteger(u.hp) && u.hp > 0, 'unit health at seed ' + seed)
      }
      if (m.phase === 'play') assert(p.hp > 0)
    }
  }

  function simulate(seed, deck = starter, swapOpening = false, preferUnits = false) {
    start(deck, seed % 8 - 1, seed)
    if (swapOpening) mulligan()
    else m.phase = 'play'
    const initial = m.p.map(p => counts(inventory(p)))
    for (let k = 0; k < 500 && m.phase !== 'over'; k++) {
      const p = m.p[0]
      if (m.phase === 'play') {
        if (m.t % 2) ai()
        else {
          const attacker = p.u.findIndex(u => u.ready)
          const recruit = preferUnits === 'switch' ? p.h.findIndex(id=>breaker(id)&&legal(id))
            : preferUnits ? p.h.findIndex(id => cards[id].atk && legal(id)) : -1
          const hand = recruit >= 0 ? recruit : p.h.findIndex(legal)
          if (attacker >= 0) attack(attacker, 0)
          else if (hand >= 0) play(hand, 0)
          else end()
        }
      } else if (m.phase === 'discard') {
        p.bin.push(p.h.pop())
        m.phase = 'play'
      } else if (m.phase === 'ad') {
        hit(p, -2)
        m.phase = 'play'
        clean()
      } else if (m.phase === 'choose') challenge(m.options[0])
      else if (m.phase === 'reveal') {
        m.phase = 'game'
        modes.add(m.g.id)
        shows[m.t%2?'rival':'player']++
      } else if (m.phase === 'game') input()
      else if (m.phase === 'score') {
        clean()
        if (m.phase !== 'over') end()
      } else throw new Error('unknown phase ' + m.phase + ' at seed ' + seed)
      invariants(seed, deck.length)
    }
    assert.equal(m.phase, 'over', 'seed ' + seed + ' stalled')
    assert(m.t <= 60)
    m.p.forEach((p, i) => assert.deepEqual(counts(inventory(p)), initial[i], 'lost or copied cards at seed ' + seed))
    return freeze()
  }

  check('1,000 seed pairs replay identically, conserve cards and terminate', () => {
    const stats = Array.from({ length: 8 }, () => ({ wins: 0, draws: 0, losses: 0, turns: [] }))
    for (let seed = 1; seed <= 1000; seed++) {
      const before = simulate(seed)
      assert.equal(simulate(seed), before, 'different outcome at seed ' + seed)
      const row = stats[m.boss + 1]
      row[m.result > 0 ? 'wins' : m.result < 0 ? 'losses' : 'draws']++
      row.turns.push(m.t)
    }
    for (let i = 0; i < stats.length; i++) {
      const { wins, draws, losses, turns } = stats[i]
      turns.sort((a, b) => a - b)
      console.log('Rival', i - 1, 'W/D/L', wins, draws, losses, 'median completed turns', turns[62])
    }
    console.log('Observed modules', [...modes].sort((a, b) => a - b).join(', '))
    for (const id of modules) assert(modes.has(id), 'Missing module ' + id)
  })

  check('Generated 30–34 card decks cover every catalogue entry and survive all rivals', () => {
    const touched = new Set()
    for (let seed = 1001; seed <= 1256; seed++) {
      const deck = Array.from({ length: 30 + seed % 5 }, (_, i) => (seed + i * 17) % cards.length)
      for (const id of deck) touched.add(id)
      simulate(seed, deck, seed % 3 === 0)
    }
    assert.equal(touched.size, cards.length)
  })

  if (process.argv.includes('--balance')) {
    check('Compare legal strategies on paired campaign seeds', () => {
      const bodies=[0,1,2,3,4,21,22,24,25,26,31,32,33,43,58].flatMap(id => [id,id])
      const policies = [
        ['Starter, keep, first legal',starter,false,false],
        ['Starter, keep, switch first',starter,false,'switch'],
        ['Starter, keep, units first', starter, false,true],
        ['Starter, mulligan, units first', starter, true,true],
        ['Unit-heavy, keep, units first', bodies, false,true],
        ['Unit-heavy, mulligan, units first', bodies, true,true]
      ]
      for (const [label, deck, replace, priority] of policies) {
        const wins = Array(7).fill(0)
        shows.player=shows.rival=0
        for (let seed = 1; seed <= 1000; seed++) {
          if (!(seed % 8)) continue
          simulate(seed, deck, replace, priority)
          if (m.result > 0) wins[m.boss]++
        }
        console.log(label, wins.join('/'), 'total wins', wins.reduce((a, b) => a+b), 'of 875. Shows',shows.player,'of',shows.player+shows.rival)
      }
    })
  }

  console.log(checks.length + ' checks passed, ' + failures.length + ' failed.')
  if (failures.length) throw new Error(failures.join('; '))
}
