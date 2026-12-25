# Choosing the stack and building

Version numbers go out of date. Run `npm view <name> version` before relying on them.

## Framework

| Need | Use | Why |
|---|---|---|
| One interactive page, demo or 3D viewer | Plain JS + esbuild | No framework to download; build is one short file |
| Content, blog, docs, landing page | Astro 7 | Sends HTML; script only for the interactive parts |
| App with many screens and state, small download matters | Svelte 5 + Vite 8 | Small runtime |
| App with many ready-made components, or a React codebase | React 19 + Vite 8 | Largest ecosystem; heavier start |
| React-style code in a small widget | Preact + Vite | Much smaller than React; test React libraries first |
| 3D | three.js, imported by name | Add React Three Fiber only if the app is already React |

Don't rewrite a working app to change framework for speed. Images, unused libraries and missing compression are usually larger and cheaper to fix.

## Bundler

- **Vite 8** by default for apps: dev server, CSS, hashed names and splitting included. It bundles with Rolldown.
- **esbuild** for a single page or a small script.
- Webpack only when the project already uses it.

### Vite 8
```js
import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: {
    sourcemap: false,
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three/ }] } } },
  },
})
```
Vite 8 replaced the object form of `manualChunks` with `codeSplitting`; older guides are out of date here.

### esbuild
```js
await build({ entryPoints: ['src/app.js'], bundle: true, minify: true, format: 'esm', target: 'es2022',
  outdir: 'dist', metafile: true, legalComments: 'linked' })
```
`pack.mjs` adds the hash. With several entry points or lazy parts, add `splitting: true` and let the host compress; that output can't use `--self-extract`.

## Splitting

- Load on click or on view: `const { openGpu } = await import('./gpu.js')`. Good candidates are 3D scenes, editors, charts and admin screens.
- Put a big, rarely changing library in its own chunk when several pages share it or the app is updated often. For one page with one visit it saves nothing.
- Avoid dozens of tiny chunks: each compresses worse and adds a request.
- Preload a lazy part when the pointer rests on its button.

## Assets

- Import only what is used: `import { x } from 'lib'`, not the whole library.
- Fonts: woff2, only the needed character sets, one or two weights. Vietnamese text needs the `vietnamese` subset as well as `latin`, or accents fall back to another font.
- Images: AVIF or WebP at the size displayed, with width and height set, `loading="lazy"` below the fold.
- Large JSON: round numbers to the precision needed and store flat arrays.

## Compression formats

- Brotli level 11 made at build time is the usual best for static text; gzip is the fallback.
- Don't run brotli 11 on each request: it is slow. For live answers use gzip or brotli around level 4-5, or zstd where the server and browser both support it.
- In browser code (`DecompressionStream`) use gzip; brotli and zstd there are not dependable across browsers.
- Compression dictionaries are not in all browsers. Skip them for small sites.
