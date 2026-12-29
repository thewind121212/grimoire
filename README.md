# Grimoire

Grimoire is a plugin for Claude Code. It makes 3D objects and 3D places for web pages from photos or from a text description.

This is a beta version.

## Requirements

- Claude Code
- Node.js 20 or later
- ffmpeg
- Linux. On Windows, use WSL.

## Install

1. Install the test browser:
   ```
   npx playwright install chromium
   ```
2. Add the marketplace:
   ```
   claude plugin marketplace add thewind121212/grimoire
   ```
3. Install the plugin:
   ```
   claude plugin install grimoire@grimoire
   ```
4. Start Claude Code again.

## Use

| Command | Function |
|---|---|
| `/grimoire:build` | Makes one object or one place. It finds the correct type from your request. |
| `/grimoire:flemme` | Makes a realistic person: face, hair, body, clothes and movement. It also needs Blender, Python 3 and gcc. |
| `/grimoire:critique` | Gives advice to improve an object or a place. It measures the speed. It does not change your files. |
| `/grimoire:library` | Shows all finished objects on one page. You can use an object again in a new place. |

Examples:

```
/grimoire:build make this vase, photo: ./vase.jpg
/grimoire:build a small tea house in the evening
/grimoire:critique ./chair.glb
/grimoire:library
```

You can also write a usual sentence, for example: "Make this chair in 3D."

## Update

1. Get the new version:
   ```
   claude plugin marketplace update grimoire
   claude plugin update grimoire@grimoire
   ```
2. Start Claude Code again.

## Your objects

Grimoire keeps finished objects in `~/.grimoire/library`. To move them to a different computer, copy this folder.

## Credits

- Surface photos: [Poly Haven](https://polyhaven.com), CC0.
- Base head and bodies: [Blender Studio Human Base Meshes](https://www.blender.org/download/demo-files/), CC0.
- Part of the knowledge cards and the search method: [3dviz-pro-max](https://github.com/viettranx/3dviz-pro-max), MIT. The license is in `plugins/grimoire/skills/ende/knowledge/LICENSE-3dviz.txt`.
- Some work methods: [ECC](https://github.com/affaan-m/ECC), MIT.
