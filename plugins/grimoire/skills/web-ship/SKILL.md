---
name: web-ship
description: Best practices for building, bundling, compressing and publishing a web app or web page so it downloads small, opens fast and runs smoothly on slow computers. Covers choosing the framework and bundler (Vite, esbuild, plain JS, Astro, Svelte, React), code splitting, gzip/brotli, caching, 3D/WebGL render cost, and checks before and after publishing. Use whenever the user is about to build an app, pick a stack or framework, bundle, minify, gzip, optimize load speed or file size, put a page on a public or static host, or make a zip to share, even if they only say "up len public", "build app", "toi uu", "nen lai" or "sao tai cham".
---

# Build and publish a light web app

Drawing speed depends on the visitor's computer. What we control is how much they download, how much code runs before the first picture, and how much is drawn per frame. Measure these three; don't guess.

## Limits on what to touch

Work on the app's own build and files. Don't change the web server, proxy, DNS or another project unless the user asks. If the host is badly set up, use the fallback in step 3 and mention the finding once.

## Steps

1. **Choose the smallest stack that fits.** Keep what an existing project already uses. For a new one read `references/stack.md`.
2. **Build for production**: minified, unused code removed, heavy parts loaded only when opened. Settings are in `references/stack.md`.
3. **Compress.** First see what the host really does, since many static hosts send files raw:
   ```
   bash <this skill>/scripts/check-delivery.sh https://host/path/index.html
   ```
   | Host | Do this |
   |---|---|
   | Compresses text already | Nothing. |
   | Serves ready-made `.br`/`.gz` files, or it is our own server | `node <this skill>/scripts/pack.mjs dist out` |
   | Sends raw and can't be changed | `node <this skill>/scripts/pack.mjs dist out --self-extract` |

   `--self-extract` ships the script as gzip and lets the browser unpack it. It needs a single-file script, because a script started this way can't find sibling files by relative path. It also fails under a security policy (CSP) that forbids `blob:` scripts.
   Compress text only (html, js, css, json, svg, wasm, glb). Woff2, webp, jpg, png and mp4 are already compressed.
4. **Cache.** Give files a hash in the name (`app.3f9a1c2b.js`) so a new build is a new address. Ideal headers: hashed files `public, max-age=31536000, immutable`; `index.html` `no-cache`. If headers can't be changed, hashed names still prevent mixing old and new files.
5. **For 3D, canvas or animation**, read `references/render.md`.
6. **Check the built package, not the dev version** (next section), then publish.
7. **After publishing**, open the public address without a login, run `check-delivery.sh` again, and compare the files with the local ones.

## Check before publishing

- Works from a subfolder: use relative addresses (`./app.js`; Vite: `base: './'`).
- No page errors, no failed requests, no request to a private address. Test at phone and computer sizes.
- Search the output for passwords, tokens, LAN addresses, emails and names. Anything in browser code is public; environment variables bundled into it are too.
- Source maps are not uploaded unless wanted.
- No photos or fonts that we lack the right to share. Use sample data in place of private live data, and say so on the page.
- Look at what is already at the destination before overwriting it.
- Upload hashed files first and `index.html` last, so no visitor gets a page pointing at missing files.
- Passwords: use a script that asks for them in the user's terminal. Don't save them in a file or put them in a command line.

## Starting targets

Compressed sizes. Adjust them after measuring; they are judgement, not a standard.

| Kind | JS before first view |
|---|---|
| Text or landing page | under 30 KB |
| Ordinary app | under 150 KB |
| 3D page, three.js included | under 250 KB, each extra object loaded on demand |

When a target is missed, list what takes the space (esbuild `--metafile` with `--analyze`) and fix the largest item first.

## A zip that opens by double click

Browsers block `<script type="module" src>` on `file://`, but an inline module works. Put the script inside the HTML (escape `</script` and `<!--`), with fonts and images as data addresses. Fetching neighbouring files won't work there. Unzip it and open it through `file://` before handing it over.

## Tell the user

Give the link first, then size before and after, what was checked, and what was not (for example, a real slow laptop).
