// Use the same UV set, matrix, wrap modes and transfer function as the material.
import {Color, SRGBColorSpace, Vector2} from 'three'
import {TIME} from './plan.js'

export const linear = v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
export function diffuseSampler(texture, geometry, pixels, size) {
  const uv = geometry.getAttribute(texture.channel ? 'uv' + texture.channel : 'uv')
  if (!uv) {
    if (texture.channel) throw Error('Missing UV set for bounce colour')
    return null // legacy meshes without a map coordinate use the base colour
  }
  if (texture.matrixAutoUpdate) texture.updateMatrix()
  const p = new Vector2(), srgb = texture.colorSpace === SRGBColorSpace
  const cell = x => Math.min(size - 1, Math.max(0, Math.floor(x * size)))
  return (color, i) => {
    texture.transformUv(p.fromBufferAttribute(uv, i))
    const offset = 4 * (cell(p.y) * size + cell(p.x))
    for (let k = 0; k < 3; k++) {
      const value = pixels[offset + k] / 255
      color[k] *= srgb ? linear(value) : value
    }
  }
}

export function lightRatio(target, measured, label) {
  if (![target, measured].every(x => Number.isFinite(x) && x >= 0))
    throw Error('Invalid light measurement for ' + label)
  if (target === 0) return 0
  if (!measured) throw Error('No measured energy for ' + label + '. Inspect emitters, openings and normals before rebaking.')
  return target / measured
}

export function exposure(level, mean) {
  if (!Number.isFinite(mean) || mean < 0 || !Number.isFinite(level) || level <= 0)
    throw Error('Invalid exposure inputs')
  return Math.min(4, Math.max(.4, level / Math.max(mean, 1e-6)))
}

// Each packed texel stores front RGB and reverse illumination for thin surfaces.
// Only visible front samples set the exposure. Row padding does not represent geometry.
export function mixLight(plan, skyBytes, lampBytes, points, mask) {
  if (!Number.isInteger(points) || points < 1 || points * 4 > skyBytes.length ||
      skyBytes.length !== lampBytes.length * 2 || mask.length !== points) throw Error('Invalid lighting buffers')
  const time = TIME[plan.time] ?? TIME.day
  const lamp = new Color(plan.finish?.lamp?.color ?? '#ffbc79').multiplyScalar(time.lamp / 8).toArray()
  const sky = time.color.map((v, i) => v / TIME.day.color[i] * time.sky)
  const data = new Uint8Array(skyBytes.length)
  const weights = [.3, .6, .1]
  let sum = 0, count = 0
  for (let i = 0; i < points; i++) {
    const seen = mask[i] === '1'
    if (seen) count++
    for (let c = 0; c < 4; c++) {
      const channel = c === 3 ? 1 : c
      const s = (skyBytes[i*4+c] / 255) ** 2 * 4
      const l = (lampBytes[i*2+(c === 3 ? 1 : 0)] / 255) ** 2 * 4
      const v = s * sky[channel] + l * lamp[channel]
      if (seen && c < 3) sum += v * weights[c]
      data[i*4+c] = Math.min(255, Math.round(Math.sqrt(v / 4) * 255))
    }
  }
  if (!count) throw Error('No visible lighting samples. Check the room bounds and face normals.')
  const mean = sum / count
  return {data, mean, auto: Math.round(exposure(time.level, mean) * 100) / 100}
}

// Diagnostic captures only. The ordinary exp parameter multiplies an adaptive
// value, so identical exp on two URLs does not lock the camera across rebakes.
export function fixedExposure(query) {
  if (!query.has('still') || !query.has('fixedExposure')) return null
  const value = Number(query.get('fixedExposure'))
  if (!Number.isFinite(value) || value <= 0) throw Error('fixedExposure must be finite and positive')
  return value
}
