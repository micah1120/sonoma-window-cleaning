#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$ROOT/public/icons/windows"
SIZE="${1:-512}"

render() {
  local base="$1"
  local src="$DIR/${base}-source.svg"
  local png="$DIR/.tmp-${base}.png"
  local jpg="$DIR/${base}.jpg"

  if [[ ! -f "$src" ]]; then
    echo "skip (no source): $src" >&2
    return 0
  fi

  qlmanage -t -s "$SIZE" -o "$DIR" "$src" >/dev/null
  mv "$DIR/$(basename "$src").png" "$png"
  sips -s format jpeg -s formatOptions 92 "$png" --out "$jpg" >/dev/null
  rm -f "$png"
  echo "wrote $jpg"
}

for base in window-screen screen-square screen-rectangle screen-sliding-door screen-arch-half-moon; do
  render "$base"
done