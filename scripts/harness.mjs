// Run with: node scripts/harness.mjs
//
// This is the safety net for the things that actually went wrong in this
// project: atlas entries pointing at sheet names that do not exist, rects that
// fall outside the sheet, hand-drawn label plates that were generated but never
// wired into the atlas, and TODO items quietly left undone.
//
// It is intentionally dependency-free and read-only.

import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { dirname, resolve, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(resolve(root, p), 'utf8')

const failures = []
const notes = []
const fail = (msg) => failures.push(msg)

// ---------------------------------------------------------------- 1. tests
{
  const { execFileSync } = await import('node:child_process')
  let out = ''
  try {
    out = execFileSync(process.execPath, ['tests.js'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (e) {
    out = String(e.stdout || '') + String(e.stderr || '')
  }
  const m = out.match(/(\d+) checks passed, (\d+) failed/)
  if (!m) fail('rules tests did not report a summary')
  else if (m[2] !== '0') fail(`rules tests: ${m[2]} failing`)
  else notes.push(`rules tests: ${m[1]} checks passed`)
}

// ------------------------------------------------- 2. atlas geometry sanity
// art.js is a classic script that only builds objects, so evaluate it and read
// the real tables instead of regexing them.
const art = read('art.js')
const tables = new Function(art + String.fromCharCode(10) + ';return { sheets, atlas, lettering }')()
const sheets = tables.sheets
const atlas = tables.atlas
const lettering = tables.lettering

const assetFiles = new Set(readdirSync(resolve(root, 'assets')).filter((f) => f.endsWith('.png')).map((f) => f.replace(/\.png$/, '')))
for (const [name, a] of Object.entries(atlas)) {
  const [sheet, x, y, w, h] = a
  if (!assetFiles.has(sheet)) {
    fail(`atlas "${name}" points at missing asset assets/${sheet}.png`)
    continue
  }
  const dim = sheets[sheet]
  if (!dim) {
    fail(`atlas "${name}" uses sheet "${sheet}" with no declared size`)
    continue
  }
  if (x + w > dim[0] || y + h > dim[1]) {
    fail(`atlas "${name}" rect ${x},${y},${w},${h} exceeds sheet ${sheet} ${dim.join('x')}`)
  }
}
notes.push(`atlas: ${Object.keys(atlas).length} entries over ${Object.keys(sheets).length} sheets, all rects inside their sheets`)

// ------------------------------------- 3. every lettered plate is reachable
for (const n of lettering) {
  if (!atlas[n]) fail(`lettering entry "${n}" has no atlas rect, so plank() falls back to a font plate`)
}
notes.push(`lettering: ${lettering.length} plates all mapped`)

// --------------------------------- 4. sprite()/paint() names used in the ui
const ui = read('ui.js')
const usedNames = new Set()
// only fully literal names; 'boss'+b style concatenation is checked at runtime instead
for (const m of ui.matchAll(/sprite(?:Fit)?\(\s*'([A-Za-z0-9_-]+)'\s*[,)]/g)) usedNames.add(m[1])
for (const m of ui.matchAll(/paint\(\s*'([A-Za-z0-9_-]+)'\s*[,)]/g)) usedNames.add(m[1])
for (const n of usedNames) {
  if (!atlas[n] && !sheets[n]) fail(`ui.js draws "${n}" which is neither an atlas entry nor a sheet`)
}

// --------------------------------------------------- 5. TODO progress report
let todoTotal = 0
let todoDone = 0
const openItems = []
for (const line of read('TODO.md').split(/\r?\n/)) {
  const m = line.match(/^- \[( |x|~|\?)\] \*\*(.+?)\*\*/)
  if (!m) continue
  todoTotal++
  if (m[1] === 'x') todoDone++
  else openItems.push(`${m[1] === ' ' ? 'todo' : m[1]}  ${m[2]}`)
}

// ------------------------------------------------------------------ report
console.log('What the Deck?! harness')
console.log('----------------------')
for (const n of notes) console.log('  note  ' + n)
console.log(`  todo  ${todoDone}/${todoTotal} done, ${openItems.length} open`)
for (const o of openItems) console.log('        - ' + o)
if (failures.length) {
  console.log('')
  for (const f of failures) console.log('  FAIL  ' + f)
  console.log(`\n${failures.length} check(s) failed`)
  process.exit(1)
}
console.log('\nall structural checks passed')
