// Opt-in for an untextured lathe in centimetres. The profile can have uneven
// sampling, rolled lips and a return wall. Keep UV0 for labels or other maps.
import {DataTexture, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, Vector3} from 'three'

export function turnedMetal(geometry, material, {pitch, variation, seed = 1} = {}) {
  const {points, segments} = geometry.parameters ?? {}
  const p = geometry.getAttribute('position')
  if (geometry.type !== 'LatheGeometry' || !geometry.index || !points || p.count !== points.length * (Math.floor(segments) + 1))
    throw Error('Use the original indexed LatheGeometry before merging')
  if (!material.isMeshStandardMaterial || material.metalness <= 0 || material.roughnessMap || material.metalnessMap ||
      geometry.hasAttribute('uv1') || Object.values(material).some(t => t?.isTexture && t.channel === 1))
    throw Error('Turned metal needs bare metal, unused UV1 and free metal/roughness maps')
  if (!(Number.isFinite(pitch) && pitch > 0 && Number.isFinite(variation) && variation > 0 &&
        variation < material.roughness && variation + material.roughness <= 1 && Number.isSafeInteger(seed)))
    throw Error('Expected positive pitch in cm, integer seed and roughness ± variation within (0,1]')

  // G modulates roughness, B keeps base metalness. Nonperiodic spacing within
  // the tile avoids a regular ribbed appearance. Mips average fine lines away.
  const w = 16, h = 512, peak = material.roughness + variation
  const pixels = new Uint8Array(w * h * 4)
  let state = seed >>> 0
  const noise = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2147483648) - 1
  for (let row = 0; row < h; row++) {
    const line = noise()
    for (let x = 0; x < w; x++) {
      const rough = material.roughness + variation * (.82 * line + .18 * noise())
      const g = Math.round(255 * rough / peak)
      pixels.set([g, g, 255, 255], 4 * (row * w + x))
    }
  }
  const uv = new Float32Array(p.count * 2)
  const a = new Vector3(), b = new Vector3()
  let length = 0
  for (let j = 0; j < points.length; j++) {
    b.fromBufferAttribute(p, j)
    if (j) length += a.distanceTo(b)
    a.copy(b)
    for (let k = 0; k <= Math.floor(segments); k++) {
      const i = k * points.length + j
      uv[2*i] = k / Math.floor(segments)
      uv[2*i+1] = length / (pitch * h)
    }
  }
  if (!length || !uv.every(Number.isFinite)) throw Error('Invalid lathe profile or pitch')
  const texture = new DataTexture(pixels, w, h)
  texture.channel = 1
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = LinearMipmapLinearFilter
  texture.magFilter = LinearFilter
  texture.needsUpdate = true
  geometry.setAttribute('uv1', new Float32BufferAttribute(uv, 2))
  material.roughness = peak
  material.metalnessMap = material.roughnessMap = texture
  material.needsUpdate = true
}
