// Runs once, in bake.mjs's browser: makes the object with its contact shading and hands out plain numbers and pictures.
import * as THREE from 'three'
import { HOOKS } from './hooks.js'
import { quality, shade } from './kit.js'
import { createObject } from './object.js'
import tuned from './tuned.js'
const STRENGTH = ['normalScale', 'clearcoatNormalScale', 'bumpScale', 'displacementScale', 'displacementBias', 'aoMapIntensity', 'lightMapIntensity', 'normalMapType'] // three.js forgets these when a material is saved without its pictures
const b64 = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(blob) }), bytes = (a) => b64(new Blob([a]))
window.bake = () => bakeObject(createObject)
export async function bakeObject(make) { quality.detail = tuned.detail; const thing = make(); shade(thing); const { root, parts, name, teardown = null, inner = [], look, linings = {}, set = false, far = 0 } = thing, pictures = [], seen = new Map(), materials = [], known = new Map(), meshes = [], names = new Map(Object.entries(parts).map(([n, g]) => [g, n]))
  const picture = async (t, slot) => { if (!seen.has(t)) { const i = t.image, c = document.createElement('canvas'), w = i.width, h = i.height; c.width = w; c.height = h; const x = c.getContext('2d'); if (t.isDataTexture) x.putImageData(new ImageData(new Uint8ClampedArray(i.data), w, h), 0, 0); else x.drawImage(i, 0, 0)
    const quality = w * h <= 16384 ? 1 : slot === 'normalMap' ? 0.97 : 0.9, blob = await new Promise((ok) => c.toBlob(ok, 'image/webp', quality)); seen.set(t, pictures.length); pictures.push({ size: [w, h], flip: t.flipY, wrap: [t.wrapS, t.wrapT], repeat: t.repeat.toArray(), offset: t.offset.toArray(),
      center: t.center.toArray(), rotation: t.rotation, channel: t.channel,
      matrix: t.matrixAutoUpdate ? undefined : t.matrix.toArray(), space: t.colorSpace, anisotropy: t.anisotropy, data: await b64(blob) }) } return seen.get(t) }
  const material = async (m, where) => { if (Array.isArray(m)) throw new Error(`${where}: one material per mesh, please`); if (!known.has(m)) { if (m.userData.hook ? !HOOKS[m.userData.hook] : Object.hasOwn(m, 'onBeforeCompile')) throw new Error(`part "${where}": its own shader would be lost. Move it to src/hooks.js and use hook(material, 'name')`)
    const maps = {}, plain = m.clone(); for (const k of Object.keys(plain)) if (plain[k]?.isTexture) { maps[k] = await picture(m[k], k); plain[k] = null } known.set(m, materials.length); materials.push({ json: plain.toJSON(), maps, set: Object.fromEntries(STRENGTH.filter((k) => plain[k] !== undefined).map((k) => [k, plain[k].isVector2 ? plain[k].toArray() : plain[k]])) }) } return known.get(m) }
  const node = async (o, home = 'object') => { const where = names.get(o) || o.name || home; if (o.isInstancedMesh || o.isSkinnedMesh || o.isLight || o.isPoints || o.isLine) throw new Error(`part "${where}": ${o.type} can't be baked. Join copies with add(); leave lamps to the scene`)
    const d = { name: o.name, part: names.get(o), move: o.position.toArray(), turn: o.quaternion.toArray(), size: o.scale.toArray(), hidden: !o.visible || undefined }
    if (o.isMesh) { const a = o.geometry.attributes, n = a.position.count, list = (x, k) => { const f = new Float32Array(n * k); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) f[i * k + j] = x.getComponent(i, j); return bytes(f) }; d.mesh = meshes.length; const mesh = { where, material: await material(o.material, where), cast: o.castShadow, receive: o.receiveShadow, order: o.renderOrder, exact: !!o.userData.exact, tint: o.material.vertexColors && !!a.color, maps: Object.values(o.material).some((v) => v?.isTexture), index: await bytes(new Uint32Array(o.geometry.index?.array ?? Array.from({ length: n }, (_, i) => i))) }; meshes.push(mesh)
      mesh.position = await list(a.position, 3); mesh.normal = await list(a.normal, 3); if (mesh.maps && a.uv) mesh.uv = await list(a.uv, 2)
      for (const i of Object.values(materials[mesh.material].maps)) {
        const channel = pictures[i].channel
        if (channel === 0) continue
        const attr = a['uv' + channel]
        if (![1, 2, 3].includes(channel) || !attr || attr.itemSize !== 2 || attr.count !== n)
          throw new Error('Missing or invalid uv' + channel + ' on ' + where)
        mesh.extraUV ??= {}
        mesh.extraUV[channel] ??= await list(attr, 2)
      }
      if (mesh.tint) mesh.color = await list(a.color, 3) }
    d.children = []; for (const c of o.children) d.children.push(await node(c, where)); return d }
  const tree = await node(root), size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3()); return { name, teardown, inner, look, linings: Object.keys(linings), set, far, tree, materials, pictures, meshes, size: Math.max(...size) } }
