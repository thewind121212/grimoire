// Finishes for whole kinds of things, laid over the baked material without baking again: plan.json, finish.surface = { "cushion": "cloth", "tin": "brushed" }. Each one only touches the materials it fits, so a chair can have cloth and wood
export const SURFACE = {
  // thread ends catch light at the edge; the weave itself is quieter, or it looks printed from 2 m away
  cloth: { fits: (m) => m.metalness < 0.1 && m.roughness >= 0.8, set: (m) => { m.sheen = 1; m.sheenRoughness = 0.45; m.sheenColor.copy(m.color).multiplyScalar(0.55); m.normalScale.multiplyScalar(0.5) } },
  // a thin coat over a dull ground: oiled or varnished wood, cane, glazed clay
  varnish: { fits: (m) => m.metalness < 0.1 && m.roughness < 0.8, set: (m) => { m.clearcoat = 0.4; m.clearcoatRoughness = 0.28; m.roughness = Math.min(0.85, m.roughness + 0.15) } },
  // fine scratches in one direction draw the shine out into a band; polished things (cutlery) stay as they are
  brushed: { fits: (m) => m.metalness > 0.5 && (m.roughnessMap || m.roughness > 0.25), set: (m) => { m.anisotropy = 0.75 } },
  // wax on a leaf: small clear glints instead of a silver haze over the whole leaf
  waxy: { fits: (m) => m.metalness < 0.1 && m.roughness < 0.6, set: (m) => { m.roughness = 0.75; m.specularIntensity = 0.5; m.clearcoat = 0.55; m.clearcoatRoughness = 0.22 } } }
export const USUAL = { cushion: 'cloth', bench: 'cloth', 'bench-corner': 'cloth', sofa: 'cloth', bed: 'cloth', curtain: 'cloth', rug: 'cloth', napkin: 'cloth', chair: ['cloth', 'varnish'], table: 'varnish', counter: 'varnish', shelf: 'varnish', cabinet: 'varnish', tin: 'brushed', plant: 'waxy' }
export function finish(m, names) { for (const n of [names ?? []].flat()) { const s = SURFACE[n]; if (!s) { console.error(`finish.surface: "${n}" doesn't exist, only ${Object.keys(SURFACE).join(', ')}`); continue } if (m.isMeshPhysicalMaterial && s.fits(m)) { s.set(m); return n } } return '' }
