// Packs scans of real surfaces for src/layers.js: <name>-c (colour) and <name>-d (red, green: slope; blue: roughness), plus wear (red dust, green scratches, blue hand marks).
// node surfaces.mjs <folder with the scans> <out folder> [name ...]
// Scans: <asset>-c.jpg colour, -n.jpg normal (GL), -r.jpg roughness, as Poly Haven and ambientCG give them (CC0). Needs only ffmpeg.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
const [src, out, ...only] = process.argv.slice(2); if (!src || !out) { console.log('node surfaces.mjs <scans> <out> [name ...]'); process.exit(1) } mkdirSync(out, { recursive: true })
// size: cm the picture covers. boards: how many boards lie side by side in it. turn: make the grain run upwards. grain: relief taken from light and dark, for scans whose normal map is flat
const SET = {
  hinoki: { from: 'hinoki_planks', size: 188.9, boards: 13, turn: true, px: 2048, grain: 1.6 },
  oak: { from: 'oak_veneer_01', size: 183, px: 1024, grain: 1.4 },
  trowel: { from: 'brushed_concrete', size: 250, px: 1024, grain: 1.2 },
  tatami: { from: 'tatami_mat_borderless', size: 180, px: 2048, grain: 0.6 },
  grass: { from: 'leafy_grass', size: 200, px: 1024, grain: 0.5 },
  earth: { from: 'farm_soil', size: 200, px: 2048, fine: 1536, grain: 1 }, // potting earth in beds and pots, 1 mm to a point
  linen: { from: 'linen', size: 42, px: 1024, grain: 1.5 },
  wear: { mix: [['SurfaceImperfections015', 1], ['Scratches003', 1.6, 'Scratches005', 1.2], ['Fingerprints002', 1]], size: 100, px: 1024 } }
const ff = (args, input) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { input, maxBuffer: 1 << 28 }); if (r.status) throw new Error(r.stderr.toString()); return r.stdout }
const read = (f, n, turn) => ff(['-i', f, '-vf', `${turn ? 'transpose=1,' : ''}scale=${n}:${n}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
const save = (rgb, n, f, q) => { ff(['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${n}x${n}`, '-i', '-', '-vf', 'scale=out_range=full:out_color_matrix=bt709,format=yuv444p', '-color_range', 'pc', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', String(q), '-cpu-used', '6', f], rgb); return statSync(f).size }
const book = existsSync(out + '/surfaces.json') ? JSON.parse(readFileSync(out + '/surfaces.json', 'utf8')) : {}, lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), byte = (v) => Math.max(0, Math.min(255, Math.round(v)))
for (const [name, s] of Object.entries(SET)) { if (only.length && !only.includes(name)) continue; const n = s.px
  if (s.mix) { const o = Buffer.alloc(n * n * 3); s.mix.forEach((list, k) => { for (let i = 0; i < list.length; i += 2) { const p = read(`${src}/g/${list[i]}/${list[i]}_1K-JPG_Opacity.jpg`, n); for (let j = 0; j < n * n; j++) o[j * 3 + k] = byte(Math.max(o[j * 3 + k], p[j * 3] * list[i + 1])) } }); const b = save(o, n, `${out}/${name}.avif`, 26); book[name] = { size: s.size }; console.log(name, Math.round(b / 1024) + ' KB'); continue }
  const f = `${src}/${s.from}`, c = read(f + '-c.jpg', n, s.turn), m = Math.min(n, s.fine ?? 1024), flat = (k, v) => (existsSync(f + k) ? read(f + k, m, s.turn) : Buffer.alloc(m * m * 3, v)), nn = flat('-n.jpg', 128), r = flat('-r.jpg', 217), g = read(f + '-c.jpg', m, s.turn), d = Buffer.alloc(m * m * 3), mean = [0, 0, 0]; let rough = 0
  for (let i = 0; i < c.length; i++) mean[i % 3] += lin(c[i]); const H = new Float32Array(m * m); for (let i = 0; i < m * m; i++) H[i] = (g[i * 3] * 0.3 + g[i * 3 + 1] * 0.59 + g[i * 3 + 2] * 0.11) / 255
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const i = y * m + x, at = (a, b) => H[((y + b + m) % m) * m + ((x + a + m) % m)]; let nx = nn[i * 3] / 127.5 - 1, ny = nn[i * 3 + 1] / 127.5 - 1; if (s.turn) [nx, ny] = [ny, -nx] // the picture was turned clockwise, so its slopes turn too
    nx += (at(-1, 0) - at(1, 0)) * s.grain; ny += (at(0, 1) - at(0, -1)) * s.grain; d[i * 3] = byte((nx + 1) * 127.5); d[i * 3 + 1] = byte((ny + 1) * 127.5); d[i * 3 + 2] = r[i * 3]; rough += r[i * 3] / 255 }
  const a = save(c, n, `${out}/${name}-c.avif`, n > 1024 ? 21 : 24), b = save(d, m, `${out}/${name}-d.avif`, 24)
  book[name] = { size: s.size, boards: s.boards, mean: mean.map((v) => +(v / (n * n)).toFixed(4)), rough: +(rough / (m * m)).toFixed(3) }; console.log(name, `colour ${Math.round(a / 1024)} KB, detail ${Math.round(b / 1024)} KB`, JSON.stringify(book[name])) }
writeFileSync(out + '/surfaces.json', JSON.stringify(book, null, 1))
