#!/usr/bin/env bash
# Encode episode 2's rendered frames with the narration and the music/effects bed into the final MP4.
#   ep2/encode.sh [out.mp4]
# Needs: ep2/frames/f_*.jpg (node film/render-film.cjs film=ep2), audio/narration.wav (audio/fit_voice.py), audio/bed.wav (audio/score.py).
set -euo pipefail
cd "$(dirname "$0")"
OUT=${1:-out/holmes-solves-your-problems.mp4}
mkdir -p "$(dirname "$OUT")"
ffmpeg -hide_banner -y -framerate 30 -i frames/f_%05d.jpg -i audio/narration.wav -i audio/bed.wav \
  -filter_complex "[1:a]aresample=48000:resampler=soxr,pan=stereo|c0=c0|c1=c0[v];[v][2:a]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -movflags +faststart \
  -c:a aac -b:a 192k -shortest "$OUT"
echo "wrote $OUT"
