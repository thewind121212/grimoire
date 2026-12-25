// node serve.mjs [address] [port]: 127.0.0.1 = this computer only; give the LAN address to open it on a phone
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
const [host = '127.0.0.1', port = '8796', dir = 'dist'] = process.argv.slice(2)
createServer(async (q, r) => { const f = basename(q.url.split('?')[0]) || 'index.html'
  try { const d = await readFile(new URL(dir + '/' + f, import.meta.url)); r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.bin') ? 'application/octet-stream' : 'text/html; charset=utf-8', 'cache-control': 'no-cache' }).end(d) } catch { r.writeHead(404).end() }
}).listen(Number(port), host, () => console.log(`http://${host}:${port}/`))
