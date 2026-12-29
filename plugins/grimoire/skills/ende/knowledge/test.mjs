import assert from 'node:assert/strict'
import {query} from './query.mjs'
const ids=q=>q.records.map(r=>r.id)
assert.deepEqual(ids(query('ende','Ghế gỗ xếp')),['object.contact','seat.slats','joint.cross','wood.finish'])
assert.deepEqual(ids(query('ende','glasses, plywoodish')),['object.contact'])
assert.deepEqual(ids(query('ende','ly thủy tinh')),['object.contact','glass.wall'])
const plan={slots:[{id:'a',by:'table',accepts:['chair'],size:[48,84,58]}]}
const check=size=>query('auberst','acacia',plan,'a',size)
assert.deepEqual(ids(check()),['scene.slot','scene.seat','scene.reflect'])
assert.equal(check([48,84,58]).fit.withinLocalBox,true)
assert.equal(check([49,81,55]).fit.withinLocalBox,false)
assert.throws(()=>check([-1,3,4]))
assert.throws(()=>query('auberst','chair',plan,'missing'))
assert.deepEqual(ids(query('ende','Máy pha espresso')),['object.contact','machine.dial','espresso.group','rack.cups'])
assert.deepEqual(ids(query('auberst','máy pha espresso')),['scene.slot','scene.espresso'])
assert(!ids(query('ende','coffee table')).includes('espresso.group'))
const camera=query('ende','Máy ảnh phim')
assert.deepEqual(ids(camera),['object.contact','camera.iris','camera.finish'])
assert.equal(camera.records[1].defaults.bladeCount,7)
assert.equal(camera.records[1].source.type,'reference-example')
assert(!ids(query('ende','camera bag')).includes('camera.iris'))
assert.deepEqual(ids(query('auberst','máy ảnh phim')),['scene.slot','scene.camera-prop'])
assert.deepEqual(ids(query('auberst','viewer camera')),['scene.slot'])
const all=JSON.parse((await import('node:fs')).readFileSync(new URL('records.json',import.meta.url)))
assert.equal(new Set(all.map(r=>r.id)).size,all.length)
for(const r of all){
 assert(r.source.type && r.source.scope,r.id)
 if(r.source.type!=='author-guidance')assert(r.source.reference,r.id)
}
const {focus}=await import('./focus.mjs')
const imported=new Set()
for(const [role,phases] of Object.entries({ende:['build','inspect','material'],auberst:['layout','inspect','material','light']})){
  for(const phase of phases) for(const [id] of focus(role,phase,'--list')){
    assert(!imported.has(id) && !all.some(r=>r.id===id))
    imported.add(id)
    assert.equal(focus(role,phase,'@'+id).records[0].id,id)
  }
}
console.log('Knowledge tests passed for '+all.length+' local + '+imported.size+' imported = '+(all.length+imported.size)+' records')
