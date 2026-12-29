import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

// Consumes the browser's raw geometry and packs a backward-readable header.
export async function pack(d) {
  await MeshoptSimplifier.ready; await MeshoptEncoder.ready; MeshoptSimplifier.useExperimentalFeatures = true
  const LOSS = d.size / 7000, chunks = [], tris = [0, 0, 0]; let size = 0 // LOSS: how far a surface may move; 0.02 mm on a cup
  const put = (a) => { const c = Buffer.from(a.buffer, a.byteOffset, a.byteLength), at = size, pad = (4 - (c.length % 4)) % 4; chunks.push(c, Buffer.alloc(pad)); size += c.length + pad; return [at, c.length] }, read = (T, s) => { const c = Buffer.from(s, 'base64'); return new T(c.buffer.slice(c.byteOffset, c.byteOffset + c.length)) }
  for (const m of d.meshes) { const P0 = read(Float32Array, m.position), N0 = read(Float32Array, m.normal), U0 = m.uv && read(Float32Array, m.uv), C0 = m.color && read(Float32Array, m.color), n = P0.length / 3; let index = read(Uint32Array, m.index); tris[0] += index.length / 3
    // Include every used UV set in vertex identity and simplification, including seams.
    const extra = Object.entries(m.extraUV ?? {}).map(([channel, bytes]) => [channel, read(Float32Array, bytes)])
    const width = 8 + extra.length * 2
    m.bright = C0 ? C0.reduce((a, v) => Math.max(a, v), 1) : 1
    const snap = (v, k) => Math.round(v * k) / k + 0
    const attrs = new Float32Array(n * width)
    const ids = new Map(), to = new Uint32Array(n), first = []
    const key = new Float32Array(width + 3)
    const keyBytes = Buffer.from(key.buffer)
    for (let i = 0; i < n; i++) {
      const j = i * width
      for (let k = 0; k < 3; k++) {
        attrs[j + k] = snap(N0[i * 3 + k], 127)
        attrs[j + 5 + k] = C0 ? snap(Math.sqrt(Math.max(0, C0[i * 3 + k]) / m.bright), 255) : 1
        key[k] = P0[i * 3 + k]
      }
      if (U0) { attrs[j+3] = U0[i*2]; attrs[j+4] = U0[i*2+1] }
      for (let k = 0; k < extra.length; k++) {
        attrs[j+8+2*k] = extra[k][1][2*i]
        attrs[j+9+2*k] = extra[k][1][2*i+1]
      }
      for (let k = 0; k < width; k++) key[3+k] = attrs[j+k]
      const idKey = keyBytes.toString('latin1')
      if (!ids.has(idKey)) { ids.set(idKey, first.length); first.push(i) }
      to[i] = ids.get(idKey)
    }
    index = index.map(i => to[i])
    let P = P0, A = attrs
    function pick(list) {
      const points = new Float32Array(list.length * 3), values = new Float32Array(list.length * width)
      list.forEach((old, i) => {
        points.set(P.subarray(old*3, old*3+3), i*3)
        values.set(A.subarray(old*width, old*width+width), i*width)
      })
      P = points
      A = values
    }
    pick(first)
    const edges = (ix) => { const keep = new Uint8Array(P.length / 3); if (C0) for (let i = 0; i < ix.length; i++) { const a = ix[i], b = ix[i % 3 === 2 ? i - 2 : i + 1]; if (Math.abs(A[a * width + 5] - A[b * width + 5]) + Math.abs(A[a * width + 6] - A[b * width + 6]) + Math.abs(A[a * width + 7] - A[b * width + 7]) > 0.2) keep[a] = keep[b] = 1 } return keep } // where the colour changes sharply every point stays, or the line gets teeth
    const scale = MeshoptSimplifier.getScale(P, 3) || 1, fewer = (ix, loss, flags) => (m.exact ? ix : MeshoptSimplifier.simplifyWithAttributes(ix, P, 3, A, width, (loss > 1 ? [20, 20, 20, 10, 10, 90, 90, 90] : [70, 70, 70, 10, 10, 90, 90, 90]).concat(Array(width - 8).fill(10)).map((w) => (w * LOSS) / scale), edges(ix), 0, (loss * LOSS) / scale, flags)[0]) // weights: bends, picture position, colour
    const I = new Uint32Array(fewer(index, 1, [])), [remap, count] = MeshoptEncoder.reorderMesh(I, true, false), back = new Uint32Array(count); remap.forEach((v, o) => { if (v < count) back[v] = o }); pick(back); const few = new Uint32Array(fewer(I, 6, ['Prune'])); tris[1] += I.length / 3; tris[2] += few.length / 3
    const lo = [0, 1, 2].map((k) => { let v = Infinity; for (let i = k; i < P.length; i += 3) v = Math.min(v, P[i]); return v }), span = lo.map((l, k) => { let v = 0; for (let i = k; i < P.length; i += 3) v = Math.max(v, P[i] - l); return v }), q = new Uint16Array(count * 3), nn = new Int8Array(count * 4), uu = new Uint16Array(count * 2), uvLo = [0, 1].map((k) => { let v = Infinity; for (let i = 3 + k; i < A.length; i += width) v = Math.min(v, A[i]); return v }), uvSpan = uvLo.map((l, k) => { let v = 0; for (let i = 3 + k; i < A.length; i += width) v = Math.max(v, A[i] - l); return v }), cc = new Uint8Array(count * 4), Wide = count > 65535 ? Uint32Array : Uint16Array
    for (let i = 0; i < count; i++) { for (let k = 0; k < 3; k++) { q[i * 3 + k] = Math.round(((P[i * 3 + k] - lo[k]) / (span[k] || 1)) * 65535); nn[i * 4 + k] = Math.round(A[i * width + k] * 127); cc[i * 4 + k] = Math.round(A[i * width + 5 + k] * 255) } for (let k = 0; k < 2; k++) uu[i * 2 + k] = Math.round(((A[i * width + 3 + k] - uvLo[k]) / (uvSpan[k] || 1)) * 65535) }
    for (const [k, [channel]] of extra.entries()) {
      const uv = new Float32Array(count * 2)
      for (let i = 0; i < count; i++) {
        uv[2*i] = A[i*width + 8 + 2*k]
        uv[2*i+1] = A[i*width + 9 + 2*k]
      }
      m.extraUV[channel] = put(uv)
    }
    Object.assign(m, { count, lo, span, uvLo, uvSpan, index: put(new Wide(I)), few: put(new Wide(few)), position: put(q), normal: put(nn), uv: U0 && put(uu), color: C0 && put(cc) }) }
  for (const p of d.pictures) p.data = put(read(Uint8Array, p.data)); let head = Buffer.from(JSON.stringify(d)); head = Buffer.concat([head, Buffer.alloc((4 - (head.length % 4)) % 4, 32)]); const n = Buffer.alloc(4); n.writeUInt32LE(head.length)
  return { bytes: Buffer.concat([n, head, ...chunks]), tris }
}
