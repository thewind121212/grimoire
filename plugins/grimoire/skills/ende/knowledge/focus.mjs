// Exact phrases first: at most two matching cards enter a request. Without one, up to three titles that lie near (near.mjs) and where else the phrase is known.
import {readFileSync,realpathSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {near} from './near.mjs'
import {clauses,names} from './text.mjs'

const scopes = new Map([
  ['ende', ['build','inspect','material']],
  ['auberst', ['layout','inspect','material','light']]
])
const read = path => JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'))
const phraseIn=(entry,positive)=>entry.phrases.filter(s=>positive.some(q=>names(q,s))).sort((a,b)=>b.length-a.length)[0]
// The same words may belong to the other skill or to another phase. Say where, do not mix it in.
function others(role,stage,positive) {
  const found=[]
  for (const [skill,stages] of scopes) for (const phase of stages) if (skill!==role||phase!==stage)
    for (const [id,entry] of Object.entries(read(skill+'/'+phase+'/index.json'))) {
      const hit=phraseIn(entry,positive)
      if (hit) found.push({skill,phase,id,title:entry.title,hit})
    }
  return found.sort((a,b)=>b.hit.length-a.hit.length||a.id.localeCompare(b.id,'en')).slice(0,2)
}

export function focus(role,stage,subject) {
  if (!scopes.get(role)?.includes(stage)) throw Error('Invalid skill or phase')
  if (typeof subject!=='string' || !subject.trim()) throw Error('Supply a subject, --list or @id')
  const dir=role+'/'+stage+'/'
  const index=read(dir+'index.json')
  if (subject==='--list') return Object.entries(index).map(([id,r])=>[id,r.title])
  const exact=subject.startsWith('@')
  const positive=clauses(subject,stage)
  const candidates=[]
  if (exact) {
    const id=subject.slice(1)
    if (!Object.hasOwn(index,id)) throw Error('Unknown ID in this skill and phase')
    candidates.push({id})
  } else {
    for (const [id,entry] of Object.entries(index)) {
      const hit=phraseIn(entry,positive)
      if (hit) candidates.push({id,hit})
    }
    candidates.sort((a,b)=>b.hit.length-a.hit.length || a.id.localeCompare(b.id,'en'))
  }
  const records=candidates.slice(0,2).map(({id,hit})=>{
    const {title,kind,revision,summary}=index[id]
    const card=read(dir+id+'.json')
    const base={id,title,kind,revision,summary}
    if (exact) return {...base,...card}
    return {...base,hit,scope:card.applies_when?.[0],avoid:card.not_for?.[0]??card.negative_signals?.[0],
      limit:card.known_limits[0],check:card.observable_checks[0]}
  })
  if (exact||records.length) return {role,stage,status:exact?'detail':'candidates',records}
  const close=near(role,stage,positive)
  const elsewhere=positive.length?others(role,stage,positive):[]
  return {role,stage,status:close.length?'near':'no-match',records,...(close.length&&{near:close}),...(elsewhere.length&&{elsewhere})}
}

if (process.argv[1] && import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href) {
  const [role,stage,subject,...extra]=process.argv.slice(2)
  if (extra.length) throw Error('focus.mjs <skill> <phase> "one subject"')
  console.log(JSON.stringify(focus(role,stage,subject)))
}
