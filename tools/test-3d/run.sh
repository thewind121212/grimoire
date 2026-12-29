#!/bin/sh
# Run both project templates in disposable folders. No dependencies inside the skill.
set -eu
cd "$(dirname "$0")/../.."
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
for role in ende auberst; do
  cp -R "plugins/grimoire/skills/$role/assets/template" "$scratch/$role"
  (cd "$scratch/$role" && npm install --prefer-offline --ignore-scripts --no-audit --no-fund && npm test && npm run build)
done
cp tools/test-3d/*.mjs "$scratch/"
cp plugins/grimoire/skills/critique/scripts/compare.mjs "$scratch/compare.mjs"
cd "$scratch"
node material.test.mjs
node light.test.mjs
