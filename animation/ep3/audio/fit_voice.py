"""Episode 3 narration with a local voice, fitted line by line to the timing in timeline.json.

timeline.json holds each line's span from the first local take the picture is cut to. Kokoro
(kokoro-onnx, runs locally) speaks each line at the pace that span needs, using its own speed
control, so nothing is stretched afterwards. Only if a line would still run into the next one is
a small atempo correction (at most 12%) applied. Each line starts at its span's start, so the
picture beats stay where they are. Writes audio/narration.wav (mono, 24 kHz).

  python audio/fit_voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin> [voice] [out.wav] [keys,to,render]

voice defaults to narration.json's "voice"; a blend is written bm_george:0.7+am_michael:0.3.
Each narration.json row is [key, spoken text, pause, caption text]: the second field is what is said
("3 AM"), the fourth only what the captions show ("3 A.M.").

Text becomes phonemes with misaki (Kokoro's own G2P: pip install "misaki[en]"), which keeps the
American r in Sherlock, burns, worth and first. kokoro-onnx's built-in espeak path drops it. FIX
patches the few words misaki gets wrong. Without misaki the script falls back to espeak.
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

EP = Path(__file__).resolve().parent.parent
model, voices = sys.argv[1:3]
cfg = json.load(open(EP / 'narration.json'))
voice = sys.argv[3] if len(sys.argv) > 3 else cfg['voice']
out = sys.argv[4] if len(sys.argv) > 4 else str(EP / 'audio' / 'narration.wav')
only = set(sys.argv[5].split(',')) if len(sys.argv) > 5 else None
TL = json.load(open(EP / 'timeline.json'))
spoken = {c[0]: c[1] for c in cfg['chunks']}
SR = 24000
tts = Kokoro(model, voices)

FIX = {'kˈændᵊllˌIt': 'kˈændᵊlˌIt'}   # candlelight: one l, not two
try:
    import espeakng_loader
    from phonemizer.backend.espeak.wrapper import EspeakWrapper
    EspeakWrapper.set_library(espeakng_loader.get_library_path())
    EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    from misaki import en, espeak
    G2P = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
except ImportError:
    G2P = None
    print('misaki not installed: falling back to espeak phonemes')

def phonemes(text):
    ps = G2P(text)[0]
    for a, b in FIX.items():
        ps = ps.replace(a, b)
    return ps

def style(v):
    if ':' not in v:
        return v
    acc = None
    for part in v.split('+'):
        name, w = part.split(':')
        s = tts.get_voice_style(name) * float(w)
        acc = s if acc is None else acc + s
    return acc.astype(np.float32)
VOICE = style(voice)

def trim(x, thr=0.01, pad=0.03):
    env = np.convolve(np.abs(x), np.ones(240) / 240, mode='same'); idx = np.where(env > thr)[0]
    return x[max(idx[0] - int(pad * SR), 0):min(idx[-1] + int(pad * SR), len(x))] if len(idx) else x

def say(text, speed):
    if G2P:
        a, _ = tts.create(phonemes(text), voice=VOICE, speed=speed, lang='en-us', is_phonemes=True)
    else:
        a, _ = tts.create(text, voice=VOICE, speed=speed, lang='en-us')
    return trim(a)

def atempo(a, r):
    with tempfile.TemporaryDirectory() as d:
        src, dst = Path(d) / 'a.wav', Path(d) / 'b.wav'
        sf.write(src, a, SR)
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(src), '-af', f'atempo={r:.5f}', '-ar', str(SR), str(dst)], check=True)
        return sf.read(dst, dtype='float32')[0]

chunks = TL['chunks']
N = int(round(TL['duration'] * SR)); mix = np.zeros(N, np.float32)
for i, c in enumerate(chunks):
    if only and c['key'] not in only:
        continue
    text = re.sub(r'\[[^\]]*\]', '', spoken.get(c['key'], c['text'])).strip()
    span = c['end'] - c['start']
    room = (chunks[i + 1]['start'] - c['start'] - 0.07) if i + 1 < len(chunks) else (TL['duration'] - c['start'] - 0.3)
    a = say(text, 1.0); L = len(a) / SR
    s = min(max(L / span, 0.9), 1.3)           # the model's own pace control, kept in a natural range
    if abs(s - 1.0) > 0.02:
        a = say(text, s)
    r = 1.0
    if len(a) / SR > room:
        r = min(len(a) / SR / room, 1.12); a = atempo(a, r)
    a = a * (0.16 / max(np.sqrt(np.mean(a ** 2)), 1e-6))   # even loudness line to line
    i0 = int(round(c['start'] * SR)); a = a[:max(0, N - i0)]
    mix[i0:i0 + len(a)] += a
    print(f"{c['key']:10s} span {span:4.2f}  natural {L:4.2f}  speed {s:4.2f}  -> {len(a)/SR:4.2f}s  (room {room:4.2f}, atempo {r:4.2f})")
mix *= 0.89 / max(np.abs(mix).max(), 1e-6)
sf.write(out, mix, SR)
print(f'wrote {out} ({voice}, {len(mix)/SR:.2f}s)')
