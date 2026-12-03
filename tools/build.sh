#!/usr/bin/env bash
# Rebuild all the art, and the three docs that show it, from the SVG components. Run from anywhere.
#   tools/build.sh                  everything: parts, sheets, scenes, docs
#   tools/build.sh parts            every part (both themes) as SVG, plus PNGs of the characters, and the cutaways
#   tools/build.sh sheets           the group sheets and the character contact sheets
#   tools/build.sh scenes           photograph the scenes   (add --no-bg for transparent strips)
#   tools/build.sh animate          write every scene and cutaway as a looping, self-contained animated SVG (art/animated/)
#   tools/build.sh watermarks       film every watermark doodle in action (art/watermarks/), from the site's own stylesheet
#   tools/build.sh docs             rewrite characters.md, illustrations.md, scenes.md, watermarks.md and eastereggs.md (repo root), and check they match the code
# Steps can be combined: tools/build.sh parts sheets docs
# The first run creates a Python virtualenv in .venv/ and installs Playwright + Chromium into it.
set -euo pipefail
cd "$(dirname "$0")/.."

STEPS=(); FLAGS=()
for a in "$@"; do case "$a" in --*) FLAGS+=("$a") ;; *) STEPS+=("$a") ;; esac; done
[ ${#STEPS[@]} -eq 0 ] && STEPS=(parts sheets scenes animate watermarks docs)

if [ ! -f .venv/.art-ready ]; then
  echo "Creating .venv ..."
  python3 -m venv .venv
  .venv/bin/pip install --quiet --upgrade pip
  .venv/bin/pip install --quiet playwright pillow
  .venv/bin/playwright install chromium
  touch .venv/.art-ready
fi
if [ -f .gitignore ] && ! grep -qx '\.venv/\?' .gitignore; then echo '.venv/' >> .gitignore; fi

# One bundle holds every drawing and every scene (registry.tsx), so a part is rendered once and reused everywhere.
B=tools/.build; mkdir -p "$B"
npx --yes esbuild tools/registry.tsx --bundle --platform=node --format=cjs --jsx=automatic --tsconfig=tsconfig.json \
  --alias:@/app/components/useReducedMotion=./tools/still.ts --outfile="$B/art.cjs" --log-level=error
OUT_JSON="$B/art.json" node "$B/art.cjs" 2> >(grep -v "incorrect casing" >&2)

# The animated SVGs need the scenes with their real animation clock (tools/live.ts), not the reduced-motion still.
ANIM=0
for s in "${STEPS[@]}"; do [ "$s" = animate ] && ANIM=1; done
if [ "$ANIM" = 1 ]; then
  npx --yes esbuild tools/registry.tsx --bundle --platform=node --format=cjs --jsx=automatic --tsconfig=tsconfig.json \
    --alias:@/app/components/useReducedMotion=./tools/live.ts --outfile="$B/art-live.cjs" --log-level=error
  OUT_JSON="$B/art-live.json" node "$B/art-live.cjs" 2> >(grep -v "incorrect casing" >&2)
fi

WM=0; RENDER=(); DOCS=0
for s in "${STEPS[@]}"; do case "$s" in docs) DOCS=1 ;; watermarks) WM=1 ;; animate) ;; parts|sheets|scenes) RENDER+=("$s") ;; *) echo "unknown step: $s" >&2; exit 2 ;; esac; done
[ ${#RENDER[@]} -gt 0 ] && .venv/bin/python tools/render.py "${RENDER[@]}" ${FLAGS[@]+"${FLAGS[@]}"}
[ "$ANIM" = 1 ] && .venv/bin/python tools/animate.py
if [ "$WM" = 1 ] || [ "$DOCS" = 1 ]; then   # the doodles' markup, as the page renders it; the docs need it too
  npx --yes esbuild tools/watermarks_dump.tsx --bundle --platform=node --format=cjs --jsx=automatic --tsconfig=tsconfig.json --outfile="$B/wm.cjs" --log-level=error
  OUT_JSON="$B/wm.json" node "$B/wm.cjs" 2> >(grep -v "incorrect casing" >&2)
fi
[ "$WM" = 1 ] && .venv/bin/python tools/watermarks.py
[ "$DOCS" = 1 ] && .venv/bin/python tools/build_art.py
exit 0