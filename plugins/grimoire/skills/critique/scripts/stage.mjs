// Used by views.mjs and cost.mjs: makes something a browser can open out of a scene, an object project, an object of the library or a GLB file. Returns { kind, url, dir, close }
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { serve } from '../../auberst/assets/template/browser.mjs'
const HERE = dirname(fileURLToPath(import.meta.url)), cache = (process.env.XDG_CACHE_HOME ?? homedir() + '/.cache') + '/object-3d/glb', stop = (m) => { console.log(m); process.exit(1) }
export const what = (arg) => { const r = spawnSync('node', [join(HERE, 'what.mjs'), arg], { encoding: 'utf8' }), w = JSON.parse(r.stdout || '{}'); if (!w.kind) stop(w.why ?? r.stderr); return w }
export async function stage(arg) { const w = what(arg); if (w.kind === 'page') return { ...w, url: w.at, dir: null, close() {} }; let dir
  if (w.kind === 'scene') { dir = ['dist-live', 'dist-final'].map((d) => join(w.at, d)).find((d) => existsSync(join(d, 'index.html'))); if (!dir) stop('no finished build (dist-live/ or dist-final/) in ' + w.at) }
  else if (w.kind === 'object') { dir = join(w.at, 'dist'); if (!existsSync(join(dir, 'index.html'))) stop('no finished build (dist/) in ' + w.at) }
  else { dir = mkdtempSync(join(tmpdir(), 'grimoire-'))
    if (w.kind === 'library') { const m = JSON.parse(readFileSync(join(w.at, 'meta.json'), 'utf8')); for (const [a, b] of [['index.html', 'index.html'], ['baked/object.bin', 'object.bin'], [`../../viewers/${m.viewer}.js`, 'viewer.js']]) copyFileSync(join(w.at, a), join(dir, b)) }
    else { const T = join(cache, 'node_modules/three'); if (!existsSync(T)) { mkdirSync(cache, { recursive: true }); writeFileSync(join(cache, 'package.json'), '{"private":true}'); const r = spawnSync('npm', ['i', '--silent', '--no-audit', '--no-fund', 'three@0.186'], { cwd: cache, encoding: 'utf8' }); if (r.status) stop('three.js could not be fetched: ' + r.stderr) }
      if (/\.gltf$/i.test(w.at)) stop('a .gltf has loose files beside it: export it as one .glb first'); const b = readFileSync(w.at); if (b.subarray(0, 4).toString() !== 'glTF') stop('this is not a GLB file'); const j = 'examples/jsm/'
      for (const f of ['build/three.module.js', 'build/three.core.js', j + 'loaders/GLTFLoader.js', j + 'loaders/DRACOLoader.js', j + 'controls/OrbitControls.js', j + 'environments/RoomEnvironment.js', j + 'utils/BufferGeometryUtils.js', j + 'utils/SkeletonUtils.js', j + 'libs/meshopt_decoder.module.js', j + 'libs/draco/gltf/draco_decoder.wasm', j + 'libs/draco/gltf/draco_wasm_wrapper.js']) if (existsSync(join(T, f))) copyFileSync(join(T, f), join(dir, f.split('/').pop())); copyFileSync(w.at, join(dir, 'model.glb')); copyFileSync(join(HERE, '../assets/glb.html'), join(dir, 'index.html')) } }
  const s = await serve(dir); return { ...w, ...s, dir } }
// triangles and size of every object of a scene, as its own build wrote them down
export const objects = (at) => { const plan = JSON.parse(readFileSync(join(at, 'plan.json'), 'utf8')), O = join(at, 'objects'), all = {}; for (const s of plan.slots ?? []) for (const id of [s.put].flat().filter(Boolean)) { const f = join(O, id, 'object.json'); if (!existsSync(f)) continue; const o = JSON.parse(readFileSync(f, 'utf8')); all[id] ??= { id, name: o.name, times: 0, triangles: [o.triangles].flat()[0] ?? 0, megabytes: o.megabytes ?? 0 }; all[id].times++ } return Object.values(all) }
export const sizeOf = (f) => statSync(f).size
