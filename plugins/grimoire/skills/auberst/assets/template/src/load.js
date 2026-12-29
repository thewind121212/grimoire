// Opens what bake.mjs made. Only numbers and pictures, nothing to compute, so a slow computer shows the object almost at once.
import * as THREE from 'three'
import { HOOKS } from './hooks.js'
export async function openBaked(data, weak = false) { const buf = await data, n = new DataView(buf).getUint32(0, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), view = (T, [at, len]) => new T(buf, 4 + n + at, len / T.BYTES_PER_ELEMENT)
  const pictures = await Promise.all(d.pictures.map(async (p) => { const t = new THREE.Texture(await createImageBitmap(new Blob([view(Uint8Array, p.data)], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: p.flip ? 'flipY' : 'none' })); t.flipY = false; [t.wrapS, t.wrapT] = p.wrap; t.repeat.fromArray(p.repeat); t.offset.fromArray(p.offset)
    if (p.center) t.center.fromArray(p.center)
    t.rotation = p.rotation ?? 0
    t.channel = p.channel ?? 0
    if (p.matrix) { t.matrixAutoUpdate = false; t.matrix.fromArray(p.matrix) }
    else t.updateMatrix()
    t.colorSpace = p.space; t.anisotropy = weak ? 1 : Math.min(4, p.anisotropy); t.needsUpdate = true; return t }))
  const reader = new THREE.MaterialLoader(), materials = d.materials.map(({ json, maps, set }) => { const m = reader.parse(json); for (const [k, v] of Object.entries(set)) Array.isArray(v) ? m[k].fromArray(v) : (m[k] = v); for (const [k, i] of Object.entries(maps)) m[k] = pictures[i]; if (m.userData.hook) HOOKS[m.userData.hook](m); return m })
  const shape = (m) => { const g = new THREE.BufferGeometry(), q = view(Uint16Array, m.position), p = new Float32Array(q.length), s = m.span.map((v) => v / 65535); for (let i = 0; i < q.length; i += 3) for (let k = 0; k < 3; k++) p[i + k] = m.lo[k] + q[i + k] * s[k]
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(view(Int8Array, m.normal), 4, true)); if (m.uv) { const u = view(Uint16Array, m.uv), f = new Float32Array(u.length); for (let i = 0; i < u.length; i++) f[i] = m.uvLo[i & 1] + (u[i] / 65535) * m.uvSpan[i & 1]; g.setAttribute('uv', new THREE.BufferAttribute(f, 2)) }
    for (const [channel, bytes] of Object.entries(m.extraUV ?? {})) {
      const uv = view(Float32Array, bytes)
      if (!/^[123]$/.test(channel) || uv.length !== 2 * m.count) throw Error('Invalid baked UV channel')
      g.setAttribute('uv' + channel, new THREE.BufferAttribute(uv, 2))
    }
    if (m.color) { const c = view(Uint8Array, m.color), f = new Float32Array((c.length / 4) * 3); for (let i = 0, j = 0; i < c.length; i += 4) for (let k = 0; k < 3; k++) f[j++] = (c[i + k] / 255) ** 2 * m.bright; g.setAttribute('color', new THREE.BufferAttribute(f, 3)) }
    const wide = m.count > 65535 ? Uint32Array : Uint16Array; g.setIndex(new THREE.BufferAttribute(view(wide, weak ? m.few : m.index), 1)); if (!weak && m.few) g.userData = { few: new THREE.BufferAttribute(view(wide, m.few), 1) }; return g }
  const parts = {}, grow = (o) => { const m = o.mesh != null && d.meshes[o.mesh], g = m ? new THREE.Mesh(shape(m), materials[m.material]) : new THREE.Group(); if (m) { g.castShadow = m.cast; g.receiveShadow = m.receive; g.renderOrder = m.order } g.name = o.name; g.visible = !o.hidden; g.position.fromArray(o.move); g.quaternion.fromArray(o.turn); g.scale.fromArray(o.size); if (o.part) parts[o.part] = g; for (const c of o.children) g.add(grow(c)); return g }
  const root = grow(d.tree); return { name: d.name, teardown: d.teardown, inner: d.inner, look: d.look, set: d.set, root, parts } }
