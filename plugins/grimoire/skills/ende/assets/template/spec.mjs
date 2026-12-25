// Reads spec.md. Used by versions.mjs, build.mjs and, in the skill, by gate.mjs and measure.mjs, so all of them understand it the same way.
import { readFileSync } from 'node:fs'
export const NAMES = ['near', 'middle', 'far'], KEYS = ['confirmed', 'object', 'match', 'photos', 'use', 'copies', 'nearest view', 'device', 'size', 'colours and materials', 'must have', 'must not have', 'beauty or speed', 'opens, moves, gives light', 'result', 'public', 'versions']
// 150000, 150,000, 150.000 and 150k are the same number
const amount = (t) => { const m = t.match(/^(\d+(?:[.,]\d+)*)\s*(k)?/i); if (!m) return 0; return m[2] ? Math.round(parseFloat(m[1].replace(',', '.')) * 1000) : +m[1].replace(/[.,]/g, '') }
export function readSpec(file) { const text = readFileSync(file, 'utf8'), lines = text.split('\n'), at = (key) => lines.findIndex((l) => l.toLowerCase().startsWith(key + ':')), get = (key) => { const i = at(key); if (i < 0) return null; const v = lines[i].slice(key.length + 1).trim(); if (v) return v; const more = []; for (let j = i + 1; j < lines.length && /^\s*[-*]\s+\S/.test(lines[j]); j++) more.push(lines[j].trim()); return more.join(' ') }
  const v = get('versions') ?? '', c = get('copies') ?? '', none = /^none\b/i.test(v), copies = /^(one|một|mot)\b/i.test(c) ? 1 : +(c.match(/\d+/)?.[0] ?? 0), budget = none ? null : NAMES.map((n) => amount(v.match(new RegExp(n + '\\s*[:=]?\\s*(.*)', 'i'))?.[1] ?? '')), problems = []
  for (const key of KEYS) { const x = get(key); if (x === null) problems.push(`the line "${key}:" is missing`); else if (!x || x.includes('?')) problems.push(`"${key}" is still open`) }
  if (!/^(yes|defaults)\b/i.test(get('confirmed') ?? '')) problems.push('"confirmed" must be "yes" (the user agreed) or "defaults" (the user left it to you)')
  if (c && !c.includes('?') && !copies) problems.push('"copies" needs a number')
  if (none && copies > 1) problems.push(`${copies} copies are asked for, so near, middle and far versions are needed, not "versions: none"`)
  if (!none && v && !v.includes('?') && budget.some((b) => b < 100)) problems.push('"versions" must be "none" or like "near 150000, middle 50000, far 10000"')
  const agreed = (what) => lines.find((l) => l.startsWith(what + ', user agreed:'))?.split('agreed:')[1].trim() ?? '', phone = /phone|mobile|điện thoại|dien thoai/i.test(get('device') ?? ''), usual = (copies > 30 ? [80000, 25000, 5000] : [150000, 50000, 10000]).map((n) => (phone ? n / 2 : n))
  return { scene: !none, copies, budget, usual, problems, raised: agreed('budget raised'), fault: agreed('measured fault accepted') } }
