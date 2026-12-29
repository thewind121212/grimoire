// Local, read-only retrieval. Never import code from the object or the scene.
import {readFileSync,realpathSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const read = path => JSON.parse(readFileSync(path,'utf8'))
const records = read(new URL('./records.json',import.meta.url))
const words = s => ' '+s.normalize('NFD').toLowerCase().replace(/đ/g,'d').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ')+' '
const dimensions = v => Array.isArray(v) && v.length===3 && v.every(x=>Number.isFinite(x)&&x>0)

export function query(use, subject, plan, id, measured) {
  if (!['ende','auberst'].includes(use)) throw Error('Expected ende or auberst')
  const result = {use,subject}
  let terms = subject
  if (plan || id || measured) {
    if (use!=='auberst' || !plan || !id) throw Error('Use auberst with plan and slot id')
    const slots = plan.slots.filter(s=>s.id===id)
    if (slots.length!==1 || !dimensions(slots[0].size)) throw Error('Missing, duplicate or invalid slot '+id)
    const slot=slots[0]
    terms += ' '+[slot.name,slot.put,...(slot.accepts??[])].join(' ')
    result.slot={id,sizeCm:slot.size,by:slot.by,on:slot.on}
    if (measured!==undefined) {
      if (!dimensions(measured)) throw Error('Expected three positive dimensions in cm')
      const spare=slot.size.map((n,i)=>n-measured[i])
      result.fit={measuredCm:measured,spareCm:spare.map(x=>+x.toFixed(4)),withinLocalBox:spare.every(x=>x>=0)}
    }
  }
  const text=words(terms)
  result.records=records.filter(r=>r.use===use && (!r.when.length || r.when.some(t=>text.includes(words(t)))))
  return result
}

if (process.argv[1] && import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href) {
  const [use,subject,file,id,size,...extra]=process.argv.slice(2)
  if (!subject?.trim() || extra.length) throw Error('query.mjs ende|auberst "subject materials" [plan.json slot-id [W,H,D]]')
  const result=query(use,subject,file?read(file):undefined,id,size===undefined?undefined:size.split(',').map(Number))
  console.log(JSON.stringify(result,null,2))
  if (result.fit?.withinLocalBox===false) process.exitCode=2
}
