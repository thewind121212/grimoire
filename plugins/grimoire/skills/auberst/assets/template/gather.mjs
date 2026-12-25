// node gather.mjs: plugs every baked thing of things/list.txt into objects/, runs make-plan.mjs if there is one, finds the camera, checks the plan. Run it as often as you like while objects are still being made
import { existsSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const run = (...a) => { const r = spawnSync('node', a, { encoding: 'utf8' }); return [r.status, (r.stdout + r.stderr).trim()] }, late = []; let failed = false
for (const l of readFileSync('things/list.txt', 'utf8').split('\n').map((l) => l.split('#')[0].trim()).filter(Boolean)) { const [id, kind, top = '', from = 'things/' + id] = l.split(/\s+/), args = [from.replace(/^~/, process.env.HOME), id, kind, ...(top && top !== '-' ? [top] : [])]; if (!existsSync(args[0] + '/baked/mark')) { late.push(id); continue } const [bad, said] = run('plug.mjs', ...args); console.log(said.split('. Name it')[0]); if (bad) failed = true }
if (late.length) console.log(`not baked yet: ${late.join(', ')}`)
if (existsSync('make-plan.mjs')) { const [bad, said] = run('make-plan.mjs'); if (bad) { console.log(said); process.exit(1) } }
if (JSON.parse(readFileSync('plan.json', 'utf8')).cameras.some((c) => c.photo)) console.log(run('match.mjs')[1].split('\n').at(-1))
const [bad, said] = run('check.mjs'); console.log(said); process.exit(bad || failed ? 1 : 0)
