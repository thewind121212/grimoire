// The program that makes the object, and a mark that changes with every change to it. Used by bake.mjs and build.mjs.
import { createHash } from 'node:crypto'
import { build } from 'esbuild'
export async function recipe() { const text = (await build({ entryPoints: ['src/bake.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2022' })).outputFiles[0].text; return { text, mark: createHash('sha256').update(text).digest('hex').slice(0, 16) } }
