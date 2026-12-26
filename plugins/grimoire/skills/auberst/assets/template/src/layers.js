// Surfaces built in layers, and rooms that see themselves. Lengths in cm; the first uv of a mesh must be cm along the surface, grain along v.
//   lib = await openSurfaces('./', ['hinoki', 'trowel'])           the scans packed by scripts/surfaces.mjs
//   layered(material, recipe, lib, { sheet, room })                scan + joints + tone per board + use + dust + edges, on a MeshStandardMaterial
//   seat(material, room, strength)                                 a finished object mirrors the room it stands in, with prints and dust in its gloss
//   probe = roomProbe(...)                                         photographs a room from its middle; reflections are put right for where the walls really are
import * as THREE from 'three'
export async function openSurfaces(base, names, { weak = false, version = '' } = {}) { const book = await (await fetch(base + 'surfaces.json' + version)).json(), L = new THREE.TextureLoader(), get = async (f, color) => { const t = await L.loadAsync(base + f + '.avif' + version); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = weak ? 2 : 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t }
  const lib = { wear: await get('wear') }; await Promise.all(names.map(async (n) => { const [c, d] = await Promise.all([get(n + '-c', true), get(n + '-d')]); lib[n] = { ...book[n], c, d } })); return lib }

const VARY = 'varying vec2 vS; varying vec3 vWp, vWn, vOb, vObN;'
const vertex = (s) => s.replace('#include <common>', '#include <common>\n' + VARY).replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb = position; vObN = normal;').replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 w = vec4(transformed, 1.); vec3 n = objectNormal;
#ifdef USE_INSTANCING
w = instanceMatrix * w; n = mat3(instanceMatrix) * n;
#endif
vWp = (modelMatrix * w).xyz; vWn = mat3(modelMatrix) * n; vS = uv; }`)
const TOOLS = `${VARY} uniform sampler2D tWear; uniform vec4 uBox0, uBox1; uniform vec3 uSeen;
float hs(vec2 p) { vec3 a = fract(p.xyx * vec3(.1373, .1571, .1193)); a += dot(a, a.yxz + 21.7); return fract((a.x + a.y) * a.z); }
vec3 slope(vec3 N, vec2 k, vec2 uv) { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition); vec2 ux = dFdx(uv), uy = dFdy(uv); vec3 a = cross(py, N), b = cross(N, px), T = a * ux.x + b * uy.x, B = a * ux.y + b * uy.y; float l = max(dot(T, T), dot(B, B)); return l < 1e-18 ? N : normalize(N + (T * k.x + B * k.y) * inversesqrt(l)); }
// the room was photographed from one point; a ray from anywhere else must first find the wall it hits. uBox0/1: corners in the room's own axes, w: cosine and sine of its turn
vec3 inRoom(vec3 d) { if (uBox1.x <= uBox0.x) return d; vec2 t = vec2(uBox0.w, uBox1.w); mat2 m = mat2(t.x, -t.y, t.y, t.x); vec3 p = vWp, e = d; p.xz = m * p.xz; e.xz = m * e.xz; e += vec3(equal(e, vec3(0.))) * 1e-5; p = clamp(p, uBox0.xyz + 1., uBox1.xyz - 1.); vec3 f = max((uBox0.xyz - p) / e, (uBox1.xyz - p) / e); p += e * min(f.x, min(f.y, f.z)); p.xz = p.xz * m; return normalize(p - uSeen); }`
const mirrorCode = (lit) => { let c = THREE.ShaderChunk.envmap_physical_pars_fragment; const a = 'envMapRotation * reflectVec'; if (!c.includes(a)) console.warn('layers.js: reflection code of three.js has changed'); c = c.replace(a, 'envMapRotation * inRoom(reflectVec)'); return c.replace('return PI * envMapColor.rgb * envMapIntensity;', lit ? 'return vec3(0.); // the baked light already holds this' : 'return PI * mix(vec3(dot(envMapColor.rgb, vec3(.21, .72, .07))), envMapColor.rgb, .75) * envMapIntensity; // the eye takes back part of the warm cast of a wooden room') }
const seats = (room) => ({ uBox0: { value: new THREE.Vector4(...(room?.lo ?? [0, 0, 0]), Math.cos(room?.turn ?? 0)) }, uBox1: { value: new THREE.Vector4(...(room?.hi ?? [0, 0, 0]), Math.sin(room?.turn ?? 0)) }, uSeen: { value: new THREE.Vector3(...(room?.eye ?? [0, 0, 0])) } })
const chain = (m, key, add) => { const before = m.onBeforeCompile, k = m.customProgramCacheKey.call(m); m.customProgramCacheKey = () => k + key; m.onBeforeCompile = (s, r) => { before.call(m, s, r); add(s) } }

// recipe: { photo, tint, keep, scale, relief, rough, vary, board: [width, gap, bevel, length or 0], tile: [width, height, gap, bevel], mats: [x, z, width, depth], rails: [y0, y1, y2, y3] (timber lying across the posts), cloud, dust, scratch, polish, hands, dirt }
export function layered(m, r, lib, { sheet = null, room = null } = {}) { const P = lib[r.photo], lit = !!m.lightMap, defs = [P && 'PHOTO', r.board && 'BOARD', r.tile && 'TILE', r.mats && 'MATS', r.rails && 'RAILS', sheet && lit && 'SHEET'].filter(Boolean), v4 = (a, d = 0) => ({ value: new THREE.Vector4(...[0, 1, 2, 3].map((i) => a?.[i] ?? d)) })
  const own = { tWear: { value: lib.wear }, tSheet: { value: sheet }, tC: { value: P?.c }, tD: { value: P?.d }, uMeanC: v4(P ? [...P.mean, P.rough] : null, 1), uSize: v4([(P?.size ?? 100) * (r.scale ?? 1), P?.boards ?? 1, r.keep ?? 1, r.relief ?? 1]), uJoint: v4(r.board ?? r.tile), uMats: v4(r.mats ?? r.rails), uGloss: v4([r.vary ?? 0.4, r.polish ?? 0, r.scratch ?? 0.1, r.hands ?? 0]), uAge: v4([r.cloud ?? 0.1, r.dust ?? 0.1, r.dirt ?? 0.2, r.tone ?? 0.1]), ...seats(room) }
  if (r.tint) m.color.set(r.tint); m.roughness = r.rough ?? m.roughness
  chain(m, '|layers' + defs.join() + (lit ? 'L' : ''), (s) => { Object.assign(s.uniforms, own); s.vertexShader = vertex(s.vertexShader)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${defs.map((d) => '#define L_' + d).join('\n')}\n${TOOLS}\nuniform sampler2D tC, tD, tSheet; uniform vec4 uMeanC, uSize, uJoint, uMats, uGloss, uAge; float lOpen = 1.;`).replace('#include <envmap_physical_pars_fragment>', mirrorCode(lit))
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 q = vS, id = vec2(0.), aa = max(fwidth(q), vec2(1e-4)), bend = vec2(0.); bool lying = false; float gap = 0., tone = 0., heri = 0., traffic = 0., corner = 0., up = smoothstep(.6, .95, normalize(vWn).y); vec2 at = q / uSize.x, sc = vec2(1. / uSize.x);
#ifdef L_RAILS
  { vec4 k = smoothstep(uMats - aa.y * .5, uMats + aa.y * .5, vec4(q.y)); float in1 = k.x * (1. - k.y) + k.z * (1. - k.w); vec4 e = abs(uMats - q.y); gap = clamp((.1 + aa.y * .5 - min(min(e.x, e.y), min(e.z, e.w))) / aa.y, 0., 1.) * min(1., .2 / aa.y); if (in1 > .5) { at = q.yx / uSize.x + .4; lying = true; } }
#endif
#ifdef L_BOARD
  { float w = uJoint.x, f = fract(q.x / w) * w, e = min(f, w - f); id.x = floor(q.x / w); float a = hs(id + 3.1), end = 1e3; if (uJoint.w > 0.) { float y = q.y + a * uJoint.w; id.y = floor(y / uJoint.w); end = fract(y / uJoint.w) * uJoint.w; end = min(end, uJoint.w - end); }
    float b = hs(id * 1.7 + 9.2), c = hs(id + 27.4); tone = b - .5; vec2 near = vec2(e, end), hit = clamp((uJoint.y * .5 + aa * .5 - near) / aa, 0., 1.) * min(vec2(1.), uJoint.y / aa); gap = max(hit.x, hit.y);
    bend.x = (f < w * .5 ? -1. : 1.) * (1. - smoothstep(0., uJoint.z, e - uJoint.y * .5)) * .5 * (1. - smoothstep(.25, 1.2, aa.x / uJoint.z));
    if (uSize.y > 1.) { float s = c < .5 ? 1. : -1.; sc = vec2(s * .9 / (uSize.y * w), 1. / uSize.x); at = vec2((floor(b * uSize.y) + .5 + s * .9 * (f / w - .5)) / uSize.y, q.y * sc.y + c * 7.); } else at += vec2(b, c) * 5.; }
#endif
#ifdef L_TILE
  { vec2 w = uJoint.xy, f = fract(q / w) * w, e = min(f, w - f); id = floor(q / w); vec2 hit = clamp((uJoint.z * .5 + aa * .5 - e) / aa, 0., 1.) * min(vec2(1.), uJoint.z / aa); gap = max(hit.x, hit.y); tone = hs(id) - .5; at += vec2(hs(id + 5.), hs(id + 11.)) * 5.;
    bend = (1. - 2. * step(f, w * .5)) * (1. - smoothstep(vec2(0.), vec2(uJoint.w), e - uJoint.z * .5)) * .5 * (1. - smoothstep(.25, 1.2, aa / uJoint.w)); bend += (vec2(hs(id + 2.), hs(id + 7.)) - .5) * .006; }
#endif
#ifdef L_MATS
  { vec2 o = q - uMats.xy, h = uMats.zw; bool across = o.x < h.x * .5; vec2 w = across ? vec2(h.x * .5, h.y * .25) : vec2(h.x * .25, h.y * .5), f = fract(o / w) * w, e = min(f, w - f); id = floor(o / w) + (across ? 0. : 9.); float side = across ? e.y : e.x, end = across ? e.x : e.y, a1 = across ? aa.y : aa.x; tone = hs(id) - .5;
    heri = clamp((3.2 + a1 * .5 - side) / a1, 0., 1.); gap = max(clamp((.15 + a1 - min(side, end)) / (a1 * 2.), 0., 1.) * min(1., .5 / a1), 0.); if (across) { at = at.yx; } at += vec2(hs(id + 5.), hs(id + 11.)); }
#endif
  vec3 c = diffuseColor.rgb, w1 = texture2D(tWear, q / 113.).rgb, w2 = texture2D(tWear, q.yx / 307. + .37).rgb; float r = roughnessFactor;
#ifdef L_PHOTO
  { vec2 gx = dFdx(q), gy = dFdy(q);
#ifdef L_MATS
    lying = q.x - uMats.x < uMats.z * .5;
#endif
    if (lying) { gx = gx.yx; gy = gy.yx; }
    gx *= sc; gy *= sc; vec3 p = textureGrad(tC, at, gx, gy).rgb, d = textureGrad(tD, at, gx, gy).rgb; c *= mix(vec3(1.), p / uMeanC.rgb, uSize.z); r += (d.b - uMeanC.a) * uGloss.x; vec2 k = (d.rg * 2. - 1.) * uSize.w; k.x *= sign(sc.x);
    if (lying) k = k.yx; k *= 1. - heri;
    bend += k; }
#endif
  c *= 1. + tone * uAge.w + (w2.r - .38) * uAge.x; r += tone * .06;
  if (heri > 0.) { float t = .5 + .5 * sin((q.x + q.y) * 9.) * (1. - smoothstep(.1, .5, aa.x)); c = mix(c, vec3(.075, .06, .052) * (.85 + .3 * t), heri); r = mix(r, .9, heri); }
#ifdef L_SHEET
  { vec3 s = texture2D(tSheet, vLightMapUv).rgb; lOpen = mix(.4, 1., s.r); traffic = s.g; corner = min(s.b, .7); }
#endif
  // use: feet polish the way they go, dust stays where nobody walks and in corners, hands leave a dull band on doors and rails
  r -= traffic * uGloss.y; r += w1.g * uGloss.z * (.4 + traffic); c *= 1. - w1.g * uGloss.z * .25;
  float dust = up * uAge.y * (1. - traffic) * (.35 + w1.r) * (.5 + corner); c = mix(c, vec3(.42, .4, .36), clamp(dust * .35, 0., .4)); r = mix(r, .9, clamp(dust, 0., .7));
  float band = smoothstep(70., 88., vWp.y) * smoothstep(128., 108., vWp.y); r += (w1.b - .3) * uGloss.w * (.25 + band); c *= 1. - w1.b * uGloss.w * band * .12;
  float dirt = corner * uAge.z * (.55 + .9 * w2.r); c *= 1. - vec3(.55, .62, .7) * dirt; r = mix(r, .9, dirt * .6);
  c *= 1. - gap * .72; r = mix(r, .95, gap); lOpen *= 1. - gap * .6;
  normal = slope(normal, bend, vS); diffuseColor.rgb = max(c, 0.); roughnessFactor = clamp(r, .05, 1.); }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= lOpen; reflectedLight.indirectSpecular *= lOpen * lOpen;`) }); return m }

export function seat(m, room, lib, prints = 1) { chain(m, '|seat' + (prints ? 'P' : ''), (s) => { Object.assign(s.uniforms, seats(room), { tWear: { value: lib.wear } }); s.vertexShader = vertex(s.vertexShader); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + TOOLS).replace('#include <envmap_physical_pars_fragment>', mirrorCode(false))
  if (prints) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 a = abs(vObN); vec2 q = a.y > max(a.x, a.z) ? vOb.xz : a.x > a.z ? vOb.zy : vOb.xy; vec3 w = texture2D(tWear, q / 61.).rgb, v = texture2D(tWear, q.yx / 173. + .21).rgb; float shiny = 1. - smoothstep(.25, .75, roughnessFactor), up = smoothstep(.6, .95, normalize(vWn).y);
  roughnessFactor = clamp(roughnessFactor + shiny * ((w.b * v.r) * .16 + w.g * .1) + (v.r - .38) * .1 * (1. - shiny) + up * w.r * .05, .04, 1.); }`) }); return m }

// One size for all rooms and for the first stand-in light too (three.js builds its programs anew for every size: 1.7 s of standstill when two were mixed)
// 256 on a computer, 128 on a phone; about 6 MB each at 256
export function roomProbe(pm, scene, room, size = 256) { return pm.fromScene(scene, 0, 2, 9000, { size, position: new THREE.Vector3(...room.eye) }) }
