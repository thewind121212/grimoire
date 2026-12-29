// Second layer of the lookup: everyday words, when no exact phrase fits. A field-weighted BM25 and a table of related words,
// after scripts/search.py of 3dviz-pro-max (MIT, LICENSE-3dviz.txt). The result is a short list of titles to read, never a match.
import {readFileSync} from 'node:fs'
import {accented,fold,has,spaced,table} from './text.mjs'
const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))
const FIELDS = {title:3, phrases:3, terms:2, summary:1}, K1 = 1.2, B = 0.75
// words that say nothing about a surface, a part or a light
const EMPTY = new Set('a an and are as at be by for from go how i in into is it its look looks make more my need new no of off on one or our out over real really same shop show some than that the this to too two up use used want we what when where which while who why will with without you your object objects scene thing things model models 3d realistic good nice better cafe camera machine table chair room place colour color material materials surface surfaces light lights lighting wall side top bottom picture photo floor pattern'.split(' '))
const stem = w => { let s = w.length > 3 ? w.replace(/(?<=[^s])s$/,'') : w; for (const e of ['ing','ed']) if (s.endsWith(e) && s.length-e.length >= 4) { s = s.slice(0,-e.length); break } return s.length > 4 ? s.replace(/[ey]$/,'') : s }
const bag = text => fold(text).split(/[^a-z0-9]+/).filter(w=>(w.length>2 || w==='uv') && !EMPTY.has(w)).map(stem)
// Longest phrase first, and every phrase uses up its words. "da" is leather only in a text that has accents elsewhere
const ACCENTS_ONLY = new Set(['da','len'])
const phrases = Object.entries(table).filter(([,v])=>v.length).sort((a,b)=>b[0].length-a[0].length)
export function related(q) {
  const text = {...q}, found = []
  for (const [k,v] of phrases) {
    if (!text.accents && ACCENTS_ONLY.has(k)) continue
    if (!has(text,k)) continue
    const form = text.accents ? spaced(k) : fold(spaced(k))
    while (text.marked.includes(form)) text.marked = text.marked.replace(form,' xxx ')
    // without accents "ghe da" may be a leather chair or a stone bench: say both
    found.push(...v,...(text.accents ? [] : phrases.filter(([o])=>o!==k && fold(spaced(o))===form).flatMap(([,t])=>t)))
  }
  // In a Vietnamese text only longer plain words can be English
  return new Set([...bag(text.accents ? text.marked.split(' ').filter(w=>/^[a-z0-9]{4,}$/.test(w)).join(' ') : text.marked),...bag(found.join(' '))])
}
const cache = new Map()
function corpus(role,stage) {
  const key = role+'/'+stage
  if (!cache.has(key)) {
    const rows = Object.entries(read(key+'/index.json')).map(([id,r])=>({id,title:r.title,bags:Object.fromEntries(Object.keys(FIELDS).map(f=>[f,bag([r[f]??''].flat().filter(t=>!accented(t)).join(' '))]))}))
    cache.set(key,{rows,average:Object.fromEntries(Object.keys(FIELDS).map(f=>[f,rows.reduce((s,r)=>s+r.bags[f].length,0)/rows.length||1]))})
  }
  return cache.get(key)
}
export function near(role,stage,texts,limit=3) {
  const words = new Set(texts.flatMap(t=>[...related(t)]))
  if (!words.size) return []
  const {rows,average} = corpus(role,stage), hits = [] // Vietnamese phrases of the index are left out: without accents they look like English
  for (const r of rows) {
    let score = 0
    const by = new Set()
    for (const [f,weight] of Object.entries(FIELDS)) for (const w of words) {
      const tf = r.bags[f].filter(x=>x===w).length
      if (!tf) continue
      const df = rows.filter(x=>x.bags[f].includes(w)).length, idf = Math.log1p((rows.length-df+0.5)/(df+0.5))
      score += weight*idf*tf*(K1+1)/(tf+K1*(1-B+B*r.bags[f].length/average[f]))
      if (f!=='summary') by.add(w) // a word that only occurs in the summary is chance
    }
    if (by.size) hits.push({id:r.id,title:r.title,score,by:[...by]})
  }
  hits.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id,'en'))
  return hits.filter(h=>h.score>=hits[0].score*0.45).slice(0,limit).map(({id,title,by})=>({id,title,by}))
}
