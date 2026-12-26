#!/usr/bin/env node
// Nothing is handed over unseen. gate.mjs start <file.html> <review folder> [key photo or -] | gate.mjs check <file.html> <review folder>
// check passes only when every point was looked at and passed for exactly this build.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readSpec } from '../assets/template/spec.mjs'
const hash = (f) => (existsSync(f) ? createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 16) : '')
const POINTS = { outline: 'outline and proportions match the photo', parts: 'nothing visible in the photo is missing', solid: 'nothing floats, or goes through something else (clash.mjs measures it; look at every joint it lists as joined)', detail: 'close-up holds: no plain boxes, holes, jagged or see-through edges', material: 'each material reads as what it is, also with light from behind and at night', back: 'the back is finished, not empty', exposure: 'nothing burnt white or lost in black', baked: 'baked/compare.png: colours, relief, colour lines and glass in the bottom row are like the top row (not baked: say so)' }
// marks beside the cup in finish.png, 0-10. The cup is a 9; 8 is needed in every line
const CUP = { shape: 'the shape of every part is the real one (walls, rims, lips, dents), not a cylinder or a box', edges: 'round, smooth outline and a soft edge that catches light, from this near', surface: 'relief, grain, wear and change of gloss as on the cup, not one flat colour', small: 'the small real parts are there as shapes: seams, screws, feet, drops, crumbs, threads', used: 'somebody used it: traces, stains, wear, a thing left crooked; nothing copied twice' }
const [cmd, file, dir, photo] = process.argv.slice(2), fail = (m) => { console.error('NOT READY: ' + m); process.exit(1) }
if (!['start', 'check'].includes(cmd) || !file || !dir) fail('usage: gate.mjs start|check <file.html> <review folder>')
if (!existsSync(file)) fail('no file ' + file)
const build = hash(file), at = join(dir, 'review.json'), png = join(dir, 'review.png'), sheet = hash(png), beside = hash(join(dir, 'finish.png'))
const old = existsSync(at) ? JSON.parse(readFileSync(at, 'utf8')) : {}
const rounds = [...(old.rounds ?? []), ...(old.sheet && old.sheet !== sheet && [old.weakest ?? []].flat().filter((w) => String(w).length >= 12).length >= 3 ? [{ sheet: old.sheet, weakest: old.weakest, cup: Object.fromEntries(Object.entries(old.cup ?? {}).map(([k, v]) => [k, v.mark])) }] : [])]
if (cmd === 'start' && sheet && old.sheet === sheet && old.beside === beside) { writeFileSync(at, JSON.stringify({ ...old, build }, null, 1)); console.log('the sheet is identical to the reviewed one: verdicts kept') }
else if (cmd === 'start') writeFileSync(at, JSON.stringify({ build, sheet, beside, rounds, photo: photo === '-' ? 'none' : photo ?? 'not named', points: Object.fromEntries(Object.entries(POINTS).map(([k, ask]) => [k, { ask, pass: null, seen: '' }])), cup: Object.fromEntries(Object.entries(CUP).map(([k, ask]) => [k, { ask, mark: null, seen: '' }])), weakest: [], known_limits: [] }, null, 1))
else { if (!existsSync(at)) fail('not reviewed yet: run review.sh'); const r = old; if (r.build !== build) fail('the file changed after the review: run review.sh again')
  const at2 = [join(dirname(file), 'spec.md'), join(dirname(file), '..', 'spec.md')].find(existsSync); if (!at2) fail('no spec.md beside the file: write down what the user asked for (references/brief.md)')
  const spec = readSpec(at2), home = existsSync(join(dirname(file), 'src/object.js')) ? dirname(file) : dirname(at2), limits = [r.known_limits ?? []].flat(), accepted = []; if (spec.problems.length) fail(`${at2}: ${spec.problems.join('; ')}`)
  if (r.photo === 'none' && !limits.some((l) => /photo|picture/i.test(l))) fail('there was no photo to compare with: say so in known_limits')
  // measured again here, on the source and on the finished shape: nobody's word counts
  const tools = join(dirname(fileURLToPath(import.meta.url)), '../assets/template'); for (const [tool, ...more] of [['clash.mjs'], ['clash.mjs', 'baked'], ['finish.mjs']]) { const run = spawnSync(process.execPath, [resolve(tools, tool), ...more], { cwd: home, encoding: 'utf8' }); for (const l of tool === 'clash.mjs' && !more.length ? run.stdout.split('\n').filter((l) => /^(joined|grown)/.test(l)) : []) console.log(l); if (run.status !== 0) fail(`${tool}: ${(run.stdout + run.stderr).trim().slice(-900)}`); const let_ = run.stdout.match(/the user accepted it: (.*)/); if (let_) accepted.push(`${tool}: ${let_[1]}`) }
  // beside the coffee cup
  if (r.beside !== beside || !r.cup) fail('not compared with the cup: run review.sh and look at finish.png'); const low = Object.keys(CUP).filter((k) => { const c = r.cup[k]; if (!(c?.mark >= 0) || (c.seen ?? '').length < 15) return true; if (c.mark >= 8) return false; if ((c.accepted ?? '').length >= 8) { accepted.push(`beside the cup, ${k} ${c.mark}/10: ${c.seen}`); return false } return true })
  if (low.length) fail(`beside the cup (finish.png) below 8, or no note of what was seen: ${low.join(', ')}. Work on them (references/cup.md), or show the user and write their words in "accepted" beside the mark`)
  if (!(r.rounds ?? []).length) fail('this is the first sheet. The cup took several rounds: write its three weakest points in "weakest", repair them, run review.sh again and judge the new sheet')
  // every page: it must open quickly and turn on a slow computer too
  const quick = join(dir, 'speed.json'); if (!existsSync(quick)) fail('the speed is not measured: run bake.sh, then speed.sh'); const fast = JSON.parse(readFileSync(quick, 'utf8')); if (fast.build !== build) fail('the file changed after the speed test: run speed.sh again')
  if (fast.failed.length) { if (spec.fault.length < 8) fail('too slow: ' + fast.failed.join('; ') + '. Run bake.sh or see references/speed.md; or show the user and add "measured fault accepted, user agreed: <what they said>" to spec.md'); accepted.push(...fast.failed) }
  // used in a scene: the measured facts count, not an opinion
  if (spec.scene) { const crowd = join(home, 'crowd.html'), m = join(dir, 'measure.json'), lock = join(home, 'budget.json'); if (!existsSync(lock)) fail('run node versions.mjs in the project first'); if (!existsSync(crowd) || !existsSync(m)) fail('the versions are not measured: run measure.sh'); const d = JSON.parse(readFileSync(m, 'utf8'))
    if (d.build !== hash(crowd)) fail('crowd.html changed after measuring: run measure.sh again'); if (String(d.budget) !== String(spec.budget)) fail('the budget in spec.md is not the one that was measured'); const top = JSON.parse(readFileSync(lock, 'utf8')).first.map((n, i) => Math.min(n, spec.usual[i]))
    if (spec.budget.some((n, i) => n > top[i]) && spec.raised.length < 8) fail(`the budget ${spec.budget} is above ${top} (the usual for ${spec.copies} copies, or the one first agreed): ask the user, then add "budget raised, user agreed: <what they said>" to spec.md`)
    if (d.failed.length) { if (spec.fault.length < 8) fail('measured faults: ' + d.failed.join('; ') + '. Fix them, or show the user and add "measured fault accepted, user agreed: <what they said>" to spec.md'); accepted.push(...d.failed) }
    if (d.fps === null && !limits.some((l) => /speed|frame rate/i.test(l))) fail('no graphics card here, so speed was not measured: say so in known_limits'); if (r.versions?.sheet !== hash(join(dir, 'versions.png')) || !(r.versions?.seen?.length >= 15)) fail(`look at versions.png, then add to review.json: "versions": { "sheet": "${hash(join(dir, 'versions.png'))}", "seen": "<what you saw>" }`) }
  if ([r.weakest ?? []].flat().filter((w) => String(w).length >= 12).length < 3) fail('write the three things that look least real in "weakest", even when all points pass')
  const noted = (p) => (p?.seen ?? '').length >= 15, open = Object.keys(POINTS).filter((n) => { const p = r.points[n]; if (noted(p) && p.pass === true) return false; if (noted(p) && p.pass === false && (p.accepted ?? '').length >= 8) { accepted.push(`${n}: ${p.seen}`); return false } return true })
  if (open.length) fail('not passed, or no note of what was seen: ' + open.join(', ') + '. Fix them, or show the user and write their words in "accepted" beside "pass": false')
  console.log(accepted.length ? `may be handed over; the user accepted these faults, name them again: ${accepted.join(' | ')}` : 'reviewed and passed: ' + file) }
