// node what.mjs [folder, .glb file, library id or address]: is this a scene, an object, a GLB file made elsewhere, an object of the library, or a page on the web? Without an argument: the folder one is in, or the project changed last in ~/Projects. Prints one line of JSON
import { existsSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { homedir } from 'node:os'
const kind = (d) => (existsSync(join(d, 'plan.json')) && existsSync(join(d, 'check.mjs')) ? 'scene' : existsSync(join(d, 'src/object.js')) && existsSync(join(d, 'build.mjs')) ? 'object' : null), say = (o) => { console.log(JSON.stringify(o)); process.exit(o.kind ? 0 : 1) }, arg = process.argv[2]
if (/^https?:\/\//.test(arg ?? '')) say({ kind: 'page', at: arg })
const up = (d) => { for (d = resolve(d); ; d = dirname(d)) { const k = kind(d); if (k) return { kind: k, at: d, from: 'this folder' }; if (d === dirname(d)) return null } }
const LIB = join(process.env.GRIMOIRE_LIBRARY ?? join(homedir(), '.grimoire/library'), 'items')
if (/\.(glb|gltf)$/i.test(arg ?? '')) say(existsSync(arg) ? { kind: 'glb', at: resolve(arg) } : { kind: null, why: `no file ${arg}` })
if (arg) { const d = existsSync(arg) ? arg : join(homedir(), 'Projects', arg); if (existsSync(d)) { const f = up(d); if (f) say(f) } if (/^[a-z0-9-]+$/.test(arg) && existsSync(join(LIB, arg, 'meta.json'))) say({ kind: 'library', at: join(LIB, arg) }); say({ kind: null, why: `${arg} is neither a scene, an object project, a GLB file nor in the library` }) }
const here = up('.'); if (here) say(here)
const P = join(homedir(), 'Projects'), age = (d) => Math.max(...['dist-live', 'dist-final', 'dist', 'src'].map((f) => (existsSync(join(d, f)) ? statSync(join(d, f)).mtimeMs : 0))), found = (existsSync(P) ? readdirSync(P) : []).map((n) => join(P, n)).filter((d) => kind(d)).sort((a, b) => age(b) - age(a))
say(found.length ? { kind: kind(found[0]), at: found[0], from: 'the project changed last: ask whether it is meant', others: found.slice(1, 4) } : { kind: null, why: 'no 3D project found' })
