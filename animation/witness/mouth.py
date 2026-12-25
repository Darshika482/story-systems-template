"""Lip sync for a case: the loudness of each voice, 60 times a second, from its narration track.
    python3 witness/mouth.py s7e3      ->  s7e3/mouth.json  {fps, holmes: [...], watson: [...], ...}, 0..1, zero where that voice is silent"""
import json, os, sys, wave
import numpy as np
FILM = os.path.abspath(sys.argv[1]); TL = json.load(open(os.path.join(FILM, 'timeline.json')))
w = wave.open(os.path.join(FILM, 'audio', 'narration.wav')); sr, ch = w.getframerate(), w.getnchannels()
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
if ch > 1: x = x.reshape(-1, ch).mean(1)
def ma(v, n): c = np.cumsum(np.concatenate([[0], v])); return (c[n:] - c[:-n]) / n
lo = ma(x, max(1, sr // 3000)); hi = ma(x, max(1, sr // 250)); n = min(len(lo), len(hi)); b = lo[:n] - hi[:n]      # the speech band only
FPS = 60; hop = sr // FPS; win = int(sr * 0.035); frames = int(TL['duration'] * FPS) + 2
rms = np.nan_to_num(np.array([np.sqrt(np.mean(b[max(0, i * hop - win // 2):i * hop + win // 2] ** 2) + 1e-12) for i in range(frames)]))
out = {'fps': FPS}
for who in sorted({c.get('who', 'narrator') for c in TL['chunks']}):
    env = np.zeros(frames)
    for c in TL['chunks']:
        if c.get('who', 'narrator') != who: continue
        a, e = int(c['start'] * FPS), int(c['end'] * FPS) + 1; seg = rms[a:e]; ref = np.percentile(seg, 92) + 1e-9
        env[a:e] = np.clip((seg / ref - 0.12) / 0.88, 0, 1)
    out[who] = [round(float(v), 3) for v in env]
json.dump(out, open(os.path.join(FILM, 'mouth.json'), 'w'), separators=(',', ':')); print('mouth.json', frames, 'frames', [k for k in out if k != 'fps'])
