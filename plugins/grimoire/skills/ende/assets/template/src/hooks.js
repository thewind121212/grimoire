// Light effects that three.js doesn't have, found by name, so that a baked object gets them back. An effect of your own: add it here, then hook(material, 'name').
import * as THREE from 'three'
const swap = (m, key, from, to) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace(from, to) }; m.customProgramCacheKey = () => key }
export const HOOKS = {
  // light passes through petals, leaves, paper; tips are thinner than the root
  thin(m) { const { thin } = m.userData, relief = !!m.normalMap; swap(m, 'thin' + thin + relief, '#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Direct_Thin(const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cn, const in PhysicalMaterial m, inout ReflectedLight r) { RE_Direct_Physical(l, p, n, v, cn, m, r);
  vec3 c = m.diffuseContribution; c *= mix(vec3(1.), c / max(max(c.r, max(c.g, c.b)), 1e-3), 0.6); r.directDiffuse += saturate(dot(-n, l.direction)) * l.color * ${thin.toFixed(2)} * ${relief ? 'mix(0.35, 1., vNormalMapUv.y)' : '1.'} * BRDF_Lambert(c); }
#undef RE_Direct
#define RE_Direct RE_Direct_Thin`) },
  // clear in the middle, solid where it shines or turns away: for scenes with many copies
  lightGlass(m) { swap(m, 'light-glass', '#include <opaque_fragment>', `#include <opaque_fragment>
{ float rim = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.5); vec3 shine = totalSpecular; gl_FragColor.a = clamp(opacity + rim * .42 + max(shine.r, max(shine.g, shine.b)) * .9, 0., 1.); }`) },
  // the page's glass: shine is added, edges darken what is behind, coloured glass tints it. One drawing pass; real transmission draws the scene again and again
  onePass(m) { const { edge, tint, haze } = m.userData; swap(m, 'one-pass' + [edge, ...tint, haze], '#include <premultiplied_alpha_fragment>', `{ float turn = 1. - abs(dot(normal, normalize(vViewPosition))); float a = ${(0.03).toFixed(2)} + ${edge.toFixed(3)} * smoothstep(.35, .95, turn) * (1. - smoothstep(.3, .9, totalSpecular.g)); float h = ${haze.toFixed(3)}; gl_FragColor.rgb += vec3(${tint.map((v) => v.toFixed(3))}) * h * .6; gl_FragColor.a = 1. - (1. - a) * (1. - h); }`) } }
export const hook = (m, name) => { m.userData.hook = name; HOOKS[name](m); return m }
// Real glass becomes one-pass glass on the page; the GLB file gets the real one back. Frosted glass (rough all over) stays real: it has to blur what is behind it.
export function onePassGlass(root) { const made = new Map(); root.traverse((o) => { const g = o.material; if (!o.isMesh || !g.transmission || (g.roughness > 0.25 && !g.roughnessMap)) return
  if (!made.has(g)) { const part = Number.isFinite(g.attenuationDistance) ? Math.min(1, g.thickness / g.attenuationDistance) : 0, through = ['r', 'g', 'b'].map((k) => g.color[k] * g.attenuationColor[k] ** part), haze = Math.min(0.85, Math.max(0, 1 - Math.min(...through)) * 0.9), m = new THREE.MeshStandardMaterial({ color: '#000', roughness: g.roughness, envMapIntensity: g.envMapIntensity * 0.7, normalMap: g.normalMap, normalScale: g.normalScale, roughnessMap: g.roughnessMap, side: g.side, transparent: true, depthWrite: false, forceSinglePass: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })
    m.userData = { edge: g.userData.edge ?? 0.4, tint: through.map((v) => v ** (1 / 2.2)), haze }; made.set(g, Object.assign(hook(m, 'onePass'), { real: g })) }
  o.material = made.get(g); o.castShadow = false; o.renderOrder = 2 }) }
