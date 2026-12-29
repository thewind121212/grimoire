import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from './ende/node_modules/three/build/three.module.js'
import {pack} from './ende/pack.mjs'
import {openBaked} from './auberst/src/load.js'
import {finer} from './auberst/src/assemble.js'
import {finish} from './auberst/src/surface.js'
import {wearFine} from './auberst/src/hooks.js'

// Use a real Three.js object and meshoptimizer. Only the image codec and DOM are simulated.
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>({putImageData(){}}),toBlob:f=>f(new Blob(['sample']))})}
globalThis.ImageData=class {}
globalThis.FileReader=class {async readAsDataURL(blob){this.result='data:,'+Buffer.from(await blob.arrayBuffer()).toString('base64');this.onload()}}
globalThis.createImageBitmap=async()=>({width:1,height:1})
const {bakeObject}=await import('./ende/src/bake.js')
function fixture(){
  const root=new T.Group()
  const tex=new T.DataTexture(new Uint8Array([100,80,60,255]),1,1)
  tex.colorSpace=T.SRGBColorSpace
  tex.repeat.set(2,3)
  tex.offset.set(.31,.21)
  tex.center.set(.5,.5)
  tex.rotation=Math.PI/2
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.channel=1
  const normal=tex.clone()
  normal.colorSpace=T.NoColorSpace
  normal.channel=0
  normal.matrixAutoUpdate=false
  normal.matrix.setUvTransform(0,0,1,1,.5,0,0)
  const mat=new T.MeshPhysicalMaterial({map:tex,normalMap:normal,normalScale:new T.Vector2(.61,.77),metalness:.47,roughness:.36,clearcoat:.29,ior:1.4,transmission:.11})
  const g=new T.PlaneGeometry(4,4).toNonIndexed()
  const uv1=g.attributes.uv.clone()
  uv1.setX(3,.25) // one seam at a vertex shared by the two triangles
  g.setAttribute('uv1',uv1)
  const part=new T.Mesh(g,mat)
  root.add(part)
  return {name:'test',parts:{part},root}
}
async function encode(make=fixture,edit=()=>{}) {
  const raw=await bakeObject(make)
  edit(raw)
  const {bytes}=await pack(raw)
  return Uint8Array.from(bytes).buffer
}
test('UV seam, texture transforms, PBR and secondary UVs survive bake and scene subdivision', async()=>{
  const bytes=await encode()
  const original=fixture().parts.part
  for(const weak of [false,true]){
    const {parts:{part}}=await openBaked(bytes,weak)
    const m=part.material, g=part.geometry
    for(const key of ['roughness','metalness','clearcoat','ior','transmission']) assert(Math.abs(m[key]-original.material[key])<1e-6)
    for(const key of ['center','repeat','offset']) assert.deepEqual(m.map[key].toArray(),original.material.map[key].toArray())
    assert.equal(m.map.rotation,Math.PI/2)
    assert.equal(m.map.channel,1)
    assert.equal(m.map.colorSpace,T.SRGBColorSpace)
    assert.equal(m.normalMap.colorSpace,T.NoColorSpace)
    assert.deepEqual(m.normalMap.matrix.toArray(),original.material.normalMap.matrix.toArray())
    assert.deepEqual(m.normalScale.toArray(),[.61,.77])
    assert.equal(g.attributes.position.count,5)
    assert.deepEqual([...g.attributes.uv1.array].filter((_,i)=>i%2===0).sort(),[0,0,.25,1,1])
    const split=finer(g,1,weak)
    assert(split.attributes.position.count>5)
    assert.equal(split.attributes.position.count,split.attributes.uv1.count)
    assert([...split.attributes.uv1.array].every(Number.isFinite))
  }
})
test('a missing referenced UV set is rejected',async()=>{
  await assert.rejects(()=>encode(()=>{const f=fixture();f.parts.part.geometry.deleteAttribute('uv1');return f}),/uv1/)
})
test('headers without texture transform fields keep the original defaults',async()=>{
  const bytes=await encode(()=>{const f=fixture();f.parts.part.material.map.channel=0;return f},raw=>{
    for(const p of raw.pictures) for(const k of ['channel','center','matrix','rotation']) delete p[k]
  })
  const t=(await openBaked(bytes)).parts.part.material.map
  assert.deepEqual([t.rotation,t.channel,...t.center.toArray()],[0,0,0,0])
})
test('fine surface code composes with the scene shader and respects finish eligibility',()=>{
  for(const [metalness,roughness,name] of [[0,.9,'cloth'],[0,.5,'varnish'],[1,.5,'brushed'],[0,.35,'waxy']]){
    const m=new T.MeshPhysicalMaterial({metalness,roughness})
    assert.equal(finish(m,name),name)
    m.onBeforeCompile=s=>{s.uniforms.sceneLight={value:1}}
    wearFine(m,['woodx',.65])
    const shader={...T.ShaderLib.physical,uniforms:{}}
    m.onBeforeCompile(shader)
    assert.equal(shader.uniforms.uFine.value.y,.65)
    assert.equal(shader.uniforms.sceneLight.value,1)
    assert.match(shader.fragmentShader,/fineSkin\(int\(uFine/)
  }
})
test('the default Ende object packs and loads through the Auberst reader at both quality levels',async()=>{
  const {createObject}=await import('./ende/src/object.js')
  const raw=await bakeObject(createObject)
  const {bytes,tris}=await pack(raw)
  assert(tris[0]>0 && tris[1]>0 && tris[2]>0)
  for(const weak of [false,true]){
    const {root}=await openBaked(Uint8Array.from(bytes).buffer,weak)
    let triangles=0
    root.traverse(m=>{
      if (!m.isMesh) return
      triangles+=m.geometry.index.count/3
      for(const a of Object.values(m.geometry.attributes)) {
        assert.equal(a.count,m.geometry.attributes.position.count)
        assert(a.array.every(Number.isFinite))
      }
    })
    assert.equal(triangles,tris[weak?2:1])
  }
})

import {turnedMetal} from './ende/src/turned-metal.js'
import {blockedSamples} from './ende/src/sight.js'
import {onePassGlass} from './auberst/src/hooks.js'
import {glass} from './ende/src/kit.js'
test('turned grain follows profile distance through a rolled edge without replacing UV0',async()=>{
  const make=()=>{
    const root=new T.Group()
    const g=new T.LatheGeometry([[0,0],[2,0],[2,1],[2.2,1.15],[2,1.3],[0,.1]].map(p=>new T.Vector2(...p)),32)
    const m=new T.MeshPhysicalMaterial({metalness:.99,roughness:.3})
    const uv=g.attributes.uv.clone()
    turnedMetal(g,m,{pitch:.025,variation:.02})
    assert.deepEqual(g.attributes.uv.array,uv.array)
    const {data,width,height}=m.roughnessMap.image
    let sum=0
    for(let i=0;i<data.length;i+=4){
      assert.equal(data[i+2],255)
      const r=m.roughness*data[i+1]/255
      assert(r>=.279 && r<=.321)
      sum+=r
    }
    assert(Math.abs(sum/(width*height)-.3)<.002)
    assert(Math.abs(g.attributes.uv1.getY(2)*height*.025-3)<1e-5)
    assert.throws(()=>turnedMetal(g,m,{pitch:.1,variation:.01}),/unused UV1/)
    const metal=new T.Mesh(g,m), cover=new T.Mesh(new T.BoxGeometry(),glass({thickness:.08,side:T.FrontSide}))
    root.add(metal,cover)
    return {root,parts:{metal,cover},name:'finish'}
  }
  const bytes=await encode(make)
  for(const weak of [false,true]){
    const {root,parts:{metal,cover}}=await openBaked(bytes,weak)
    const m=metal.material
    assert.equal(m.metalnessMap,m.roughnessMap)
    assert.equal(m.roughnessMap.channel,1)
    assert.equal(m.roughnessMap.colorSpace,T.NoColorSpace)
    assert.equal(m.roughnessMap.wrapT,T.RepeatWrapping)
    assert.equal(metal.geometry.attributes.uv1.count,metal.geometry.attributes.position.count)
    assert(metal.geometry.attributes.uv1.array.every(Number.isFinite))
    assert.equal(cover.material.transmission,1)
    onePassGlass(root)
    assert.equal(cover.material.real.thickness,.08)
    assert.equal(cover.material.userData.hook,'onePass')
    assert.equal(cover.castShadow,false)
  }
})
test('reject mismatched projection, occupied surface maps and invalid grain scale',()=>{
  const g=new T.LatheGeometry(), m=new T.MeshPhysicalMaterial({metalness:1,roughness:.3})
  assert.throws(()=>turnedMetal(new T.BoxGeometry(),m),/LatheGeometry/)
  for(const pitch of [0,NaN,-1,Infinity])assert.throws(()=>turnedMetal(g,m,{pitch,variation:.02}),/pitch/)
  m.roughnessMap=new T.Texture()
  assert.throws(()=>turnedMetal(g,m,{pitch:.02,variation:.02}),/unused UV1/)
  assert(!g.attributes.uv1)
})
test('front clearance alone misses parallax, objects behind the print never block it',()=>{
  const mark=[new T.Vector3()], rim=new T.Mesh(new T.RingGeometry(.2,.8,36),new T.MeshBasicMaterial())
  rim.position.z=1
  const side=new T.Vector3(5,0,10)
  assert.equal(blockedSamples(new T.Vector3(0,0,10),mark,[rim]).length,0)
  assert.equal(blockedSamples(side,mark,[rim]).length,1)
  rim.position.z=-1
  assert.equal(blockedSamples(side,mark,[rim]).length,0)
  assert.throws(()=>blockedSamples(side,[],[rim]))
})
