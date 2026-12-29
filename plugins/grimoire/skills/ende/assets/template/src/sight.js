// Sample an intended opening from the actual viewing position. Both camera
// position and points on the printed surface are in world coordinates.
import {Raycaster, Vector3} from 'three'
export function blockedSamples(eye, samples, blockers) {
  if (!samples.length || !blockers.length) throw Error('Supply sight samples and potential blockers')
  const ray = new Raycaster(), direction = new Vector3(), blocked = []
  for (const part of blockers) part.updateWorldMatrix(true, true)
  for (const [i, point] of samples.entries()) {
    const distance = direction.subVectors(point, eye).length()
    if (!Number.isFinite(distance) || distance <= 0) throw Error('Invalid sight line')
    ray.set(eye, direction.normalize())
    ray.far = distance * (1 - 1e-7)
    const hit = ray.intersectObjects(blockers, true).find(h => {
      for (let obj = h.object; obj; obj = obj.parent) if (!obj.visible) return false
      const m = Array.isArray(h.object.material) ? h.object.material[h.face.materialIndex] : h.object.material
      return m.visible && !(m.transparent && !m.opacity)
    })
    if (hit) blocked.push({sample: i, blocker: hit.object.name, distance: hit.distance})
  }
  return blocked
}
