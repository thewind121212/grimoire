import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from './auberst/node_modules/three/build/three.module.js'
import {diffuseSampler, exposure, lightRatio, mixLight} from './auberst/src/light-values.js'
import {build} from './auberst/node_modules/esbuild/lib/main.js'

test('bounce colour uses UV1, rotation about the texture centre and sRGB decoding',()=>{
  const g=new T.BufferGeometry()
  g.setAttribute('uv',new T.Float32BufferAttribute([.25,.25],2))
  g.setAttribute('uv1',new T.Float32BufferAttribute([.75,.25],2))
  const t=new T.Texture()
  t.flipY=false
  t.colorSpace=T.SRGBColorSpace
  const rgba=Uint8Array.from([128,0,0,255, 0,255,0,255, 0,0,255,255, 255,255,255,255])
  const sample=()=>{
    const c=[1,1,1]
    diffuseSampler(t,g,rgba,2)(c,0)
    return c
  }
  t.channel=1
  assert.deepEqual(sample(),[0,1,0])
  t.center.set(.5,.5)
  t.rotation=Math.PI/2
  assert(Math.abs(sample()[0]-.21586)<.00001)
  t.colorSpace=T.NoColorSpace
  assert.equal(sample()[0],128/255)
  t.rotation=0
  t.offset.x=.5
  t.wrapS=T.ClampToEdgeWrapping
  assert.deepEqual(sample(),[0,1,0])
  t.wrapS=T.RepeatWrapping
  assert.equal(sample()[0],128/255)
  t.channel=2
  assert.throws(sample,/Missing UV/)
})
test('exposure ignores padding, back-light texels and masked points',()=>{
  const base=mixLight({time:'day'},[100,100,100,0],[0,0],1,'1')
  const extra=mixLight({time:'day'},[100,100,100,255,255,255,255,255,0,0,0,0],[0,255,255,0,0,0],2,'10')
  assert.equal(base.mean,extra.mean)
  assert.equal(base.auto,extra.auto)
  assert(Math.abs(base.mean-4*(100/255)**2)<1e-6)
  assert(extra.data[3]>0)
  assert.equal(extra.data.length,12)
})
test('time, warm lamps and daylight affect independent channels',()=>{
  const mix=(time,sky,lamp)=>mixLight({time,finish:{lamp:{color:'#ff8000'}}},[sky,sky,sky,0],[lamp,0],1,'1')
  const day=mix('day',100,0),night=mix('night',100,0),warm=mix('evening',0,150)
  assert(day.mean>night.mean && night.data[2]>night.data[0])
  assert.deepEqual([...warm.data],[150,70,0,0])
  assert.equal(mix('night',0,0).auto,4)
})
test('invalid or empty measurements cannot silently become NaN',()=>{
  assert.equal(lightRatio(0,0),0)
  assert.throws(()=>lightRatio(1,0,'test'))
  assert.throws(()=>mixLight({},[1,2,3,4],[0,0],1,'0'))
  assert.throws(()=>mixLight({},[1,2,3,4],[0],1,'1'))
  assert.throws(()=>exposure(.4,NaN))
  assert(Number.isFinite(exposure(.4,0)))
})
test('all three scene entry points bundle independently',async()=>{
  for (const name of ['light','live','final']) {
    const bundle=await build({entryPoints:['auberst/src/'+name+'.js'],bundle:true,format:'esm',target:'es2022',write:false})
    assert(bundle.outputFiles[0].contents.length>0)
  }
})

import {fixedExposure} from './auberst/src/light-values.js'
import {views,region} from './auberst/light-check.mjs'
test('fixed scene comparisons use the same camera and exposure without overriding normal navigation',()=>{
  assert.equal(fixedExposure(new URLSearchParams('fixedExposure=2')),null)
  assert.equal(fixedExposure(new URLSearchParams('still&exp=2')),null)
  for (const x of ['-1','0','NaN','Infinity',''])assert.throws(()=>fixedExposure(new URLSearchParams('still&fixedExposure='+x)))
  const urls=views('table&lamp',1.25)
  for(const [name,url] of Object.entries(urls)){
    const q=new URLSearchParams(url)
    assert.equal(fixedExposure(q),1.25)
    assert.equal(q.get('cam'),'table&lamp')
    assert.equal(q.has('evening'),name!=='day')
    assert.equal(q.has('nolamp'),name!=='lit')
  }
})
test('screen region isolates channel saturation, white and black with an explicit opaque denominator',()=>{
  const rgba=Uint8Array.from([255,255,252,255, 255,0,0,255, 4,4,4,255, 250,250,250,0])
  const all=region(rgba,2,2)
  assert.deepEqual([all.total,all.nearWhite,all.nearBlack,all.channelLimit],[3,1,1,2])
  assert.deepEqual([all.p05,all.p50,all.p95],[4,54,255])
  const crop=region(rgba,2,2,[1,0,1,1])
  assert.equal(crop.total,1)
  assert.equal(crop.p50,54)
  assert.equal(crop.nearWhite,0)
  assert.throws(()=>region(rgba,2,2,[1,1,1,1]),/opaque/)
  assert.throws(()=>region(rgba,2,2,[1,0,2,2]),/Invalid/)
})

test('occupied-room trace reports largest transition and stable samples',async()=>{
  const {lightTrace}=await import('./auberst/light-check.mjs')
  assert.deepEqual(lightTrace([1,2,8,9]),{low:1,high:9,largestStep:6,frame:2})
  assert.equal(lightTrace([.4,.4]).frame,null)
  assert.throws(()=>lightTrace([NaN,3]))
  assert.throws(()=>lightTrace([1]))
})

test('review only counts jointly opaque pixels and rejects crop mismatch',async()=>{
  const {compare}=await import('./compare.mjs')
  const a={width:2,height:1,data:new Uint8Array([0,0,0,255,0,0,0,0])}
  const b={...a,data:new Uint8Array(8).fill(255)}
  const {face}=compare(a,b,{face:[0,0,2,1]})
  assert.equal(face.meanAbsoluteRGB,255)
  assert.equal(face.count,1)
  assert.throws(()=>compare(a,b,{out:[0,0,3,1]}))
  assert.throws(()=>compare(a,b,{empty:[1,0,1,1]}))
})
