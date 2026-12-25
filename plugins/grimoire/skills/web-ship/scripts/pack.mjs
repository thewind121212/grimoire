#!/usr/bin/env node
// Prepare a built folder for publishing: node pack.mjs <dist> <new out folder> [--self-extract]
// Default: hash the script name, add .br and .gz beside every text file.
// --self-extract: for hosts that send files raw. Ships the script gzipped; the browser unpacks it.
import { createHash } from 'node:crypto'
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { brotliCompressSync, gzipSync } from 'node:zlib'

const [src, out, flag] = process.argv.slice(2), self = flag === '--self-extract'
const stop = (m) => { console.error(m); process.exit(1) }
if (!src || !out || (flag && !self)) stop('usage: node pack.mjs <dist> <out> [--self-extract]')
if (!existsSync(join(src, 'index.html'))) stop(`no index.html in ${src}`)
if (existsSync(out)) stop(`${out} already exists; choose a new folder`)

let html = readFileSync(join(src, 'index.html'), 'utf8')
const tags = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g)].filter((m) => !/^(https?:)?\/\//.test(m[1]))
const one = tags.length === 1 && /type="module"/.test(tags[0][0]) ? tags[0] : null
if (self && !one) stop(`--self-extract needs exactly one local module script, found ${tags.length}`)
let js, file
if (one) {
  file = one[1].replace(/^\.?\//, ''); js = readFileSync(join(src, file))
  if (self && /(?:\bfrom|\bimport)\s*\(?\s*["'`]\.{1,2}\//.test(js.toString())) stop('the script imports sibling files: build it as a single file first')
  if (self && /import\.meta\.url/.test(js.toString())) stop('the script uses import.meta.url, which changes when self-extracted')
}
cpSync(src, out, { recursive: true, filter: (f) => !/\.(map|br|gz)$/.test(f) })

if (one) {
  const hash = createHash('sha256').update(js).digest('hex').slice(0, 8), hashed = /[.-][\w-]{8,}\.js$/.test(file) ? file : file.replace(/\.js$/, `.${hash}.js`)
  rmSync(join(out, file)); writeFileSync(join(out, hashed), js)
  if (self) {
    const packed = hashed + '.bin'; writeFileSync(join(out, packed), gzipSync(js, { level: 9 }))
    // The plain file stays for browsers without DecompressionStream. The 1f8b test covers hosts that unpack it on the way.
    const boot = `const plain=new URL(${JSON.stringify(hashed)},document.baseURI).href;let u=plain;try{const r=await fetch(${JSON.stringify(packed)});if(!r.ok)throw 0;let b=await r.arrayBuffer();const h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();u=URL.createObjectURL(new Blob([b],{type:'text/javascript'}))}catch{}await import(u)`
    html = html.replace(one[0], () => `<link rel="preload" as="fetch" crossorigin href="${packed}"><script type="module">${boot}</script>`)
  } else html = html.replace(one[0], () => one[0].replace(one[1], one[1].replace(file, hashed)))
  writeFileSync(join(out, 'index.html'), html)
}

const kb = (n) => (n / 1024).toFixed(1).padStart(8) + ' KB'
for (const f of readdirSync(out, { recursive: true }).map(String).sort()) {
  const at = join(out, f); if (!statSync(at).isFile()) continue
  const d = readFileSync(at)
  if (self || !/\.(html|js|mjs|css|json|svg|wasm|glb|txt|xml)$/.test(f)) { console.log(kb(d.length), f); continue }
  const br = brotliCompressSync(d), gz = gzipSync(d, { level: 9 }); writeFileSync(at + '.br', br); writeFileSync(at + '.gz', gz)
  console.log(kb(d.length), '-> br', kb(br.length), ' gz', kb(gz.length), f)
}
if (self) console.log('visitors download the .bin; the plain .js is only a fallback')
