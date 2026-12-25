#!/usr/bin/env bash
# Encode The Only Witness, case 15 (The Dead Language): the rendered frames with the narration and the music/effects bed into the final MP4.
#   s7e15/encode.sh [out.mp4]
# Needs: s7e15/frames/f_*.jpg (node film/render-film.cjs film=s7e15), audio/narration.wav (film/tts.py), audio/bed.wav (audio/score.py).
set -euo pipefail
cd "$(dirname "$0")"
OUT=${1:-out/the-only-witness-15-the-dead-language.mp4}
mkdir -p "$(dirname "$OUT")"
# Voice first: the voice is lightly compressed and lifted; the bed ducks under him whenever he speaks (voice ~20 dB over the bed).
MIX="[1:a]aresample=48000:resampler=soxr,highpass=f=70,acompressor=threshold=0.08:ratio=3:attack=5:release=90:makeup=1.6,pan=stereo|c0=c0|c1=c0,asplit=2[v][vk];\
[2:a]aresample=48000,volume=0.6[b0];[b0][vk]sidechaincompress=threshold=0.03:ratio=4:attack=12:release=380:knee=4[b];\
[v][b]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:attack=2:release=60:level=disabled[a]"
ffmpeg -hide_banner -y -framerate 30 -i frames/f_%05d.jpg -i audio/narration.wav -i audio/bed.wav \
  -filter_complex "$MIX" \
  -map 0:v -map "[a]" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -movflags +faststart \
  -c:a aac -b:a 256k -shortest "$OUT"
echo "wrote $OUT"
