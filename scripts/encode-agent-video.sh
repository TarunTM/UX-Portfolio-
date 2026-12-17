#!/usr/bin/env bash
# Encodes one agent-select character video (with transparency) for the web.
#
# Usage: scripts/encode-agent-video.sh [--green] <source> <name>
#   --green  the source has a green-screen background: remove it first
#            (scripts/key-green-screen.mjs; the keyed master is kept next to the source)
#   source   master export: with alpha (VP9 .webm, ProRes 4444 .mov), or green screen with --green
#   name     output base name, e.g. product-designer or design-engineer
#
# Writes to public/videos/:
#   <name>.webm          720p VP9 + alpha   (Chrome, Firefox, Android)
#   <name>.mp4           720p HEVC + alpha  (Safari, iOS)
#   <name>-480.webm      480p VP9 + alpha   (phones)
#   <name>-480.mp4       480p HEVC + alpha  (phones, Safari)
#
# Keep the master outside public/ (e.g. video-sources/) so it is never deployed.
# Needs macOS for hevc_videotoolbox. Uses the ffmpeg from ffmpeg-static unless FFMPEG is set.
# Quality was picked by eye on product-designer: crf 44 / q 55 look the same as the
# 8 Mbps master at a third of the size.
set -euo pipefail

green=no
if [[ "${1:-}" == --green ]]; then green=yes; shift; fi
src="${1:?usage: $0 [--green] <source> <name>}"
name="${2:?usage: $0 [--green] <source> <name>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FFMPEG="${FFMPEG:-$ROOT/node_modules/ffmpeg-static/ffmpeg}"
OUT="$ROOT/public/videos"
mkdir -p "$OUT"

if [[ $green == yes ]]; then
  keyed="$(dirname "$src")/$name.keyed.mov"
  node "$ROOT/scripts/key-green-screen.mjs" "$src" "$keyed"
  src="$keyed"
fi

# libvpx is the only VP9 decoder that keeps the alpha channel.
dec=()
[[ "$src" == *.webm ]] && dec=(-c:v libvpx-vp9)

vp9() { # <scale filter> <crf> <out>
  "$FFMPEG" -v error -y ${dec[@]+"${dec[@]}"} -i "$src" -vf "$1,format=yuva420p" \
    -c:v libvpx-vp9 -crf "$2" -b:v 0 -row-mt 1 -deadline good -cpu-used 2 -auto-alt-ref 0 \
    -c:a libopus -b:a 64k "$3"
}
hevc() { # <scale filter> <out>
  "$FFMPEG" -v error -y ${dec[@]+"${dec[@]}"} -i "$src" -vf "$1,format=bgra" \
    -c:v hevc_videotoolbox -alpha_quality 0.5 -q:v 55 -tag:v hvc1 \
    -c:a aac -b:a 64k -movflags +faststart "$2"
}

s720="scale=-2:'min(720,ih)':flags=lanczos"
s480="scale=-2:'min(480,ih)':flags=lanczos"

vp9 "$s720" 44 "$OUT/$name.webm" &
vp9 "$s480" 42 "$OUT/$name-480.webm" &
wait
hevc "$s720" "$OUT/$name.mp4"
hevc "$s480" "$OUT/$name-480.mp4"

ls -la "$OUT/$name".webm "$OUT/$name".mp4 "$OUT/$name"-480.* |
  awk '{printf "   %7.0f KB  %s\n", $5/1024, $NF}'
