#!/usr/bin/env bash
# Turn the ElevenLabs narration take (the MP3 that el_align.py's word timings come from) into audio/narration.wav,
# shifted by the timeline's lead-in so it sits on the picture, then encode.sh mixes it with the bed.
#   ep2/audio/el_narration.sh <elevenlabs.mp3>
set -euo pipefail
cd "$(dirname "$0")"
MP3=${1:?usage: el_narration.sh <elevenlabs.mp3>}
read -r LEAD DUR < <(python3 -c "import json; d=json.load(open('../timeline.json')); print(int(round(d['lead_in']*1000)), d['duration'])")
ffmpeg -hide_banner -loglevel error -y -i "$MP3" -af "aresample=24000:resampler=soxr,adelay=${LEAD},apad" -ac 1 -t "$DUR" narration.wav
echo "narration.wav: ElevenLabs take, ${LEAD} ms lead-in, ${DUR}s"
