"""Lip sync: the loudness of each voice, 60 times a second, from the narration track.
Writes s4e4/mouth.json: {fps, holmes: [...], iris: [...], narrator: [...]}, each value 0..1, zero where that voice is silent."""
import json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); FILM = os.path.dirname(HERE)
TL = json.load(open(os.path.join(FILM, 'timeline.json')))
w = wave.open(os.path.join(HERE, 'narration.wav'))
sr, ch = w.getframerate(), w.getnchannels()
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
if ch > 1: x = x.reshape(-1, ch).mean(1)
# the speech band only: a crude band-pass by differencing two moving averages
def ma(v, n): c = np.cumsum(np.concatenate([[0], v])); return (c[n:] - c[:-n]) / n
lo = ma(x, max(1, sr // 3000)); hi = ma(x, max(1, sr // 250))
n = min(len(lo), len(hi)); b = lo[:n] - hi[:n]
FPS = 60; hop = sr // FPS; win = int(sr * 0.035)
frames = int(TL['duration'] * FPS) + 2
rms = np.nan_to_num(np.array([np.sqrt(np.mean(b[max(0, i * hop - win // 2):i * hop + win // 2] ** 2) + 1e-12) for i in range(frames)]))
out = {'fps': FPS}
for who in ('holmes', 'iris', 'narrator', 'colonel', 'countess', 'finch', 'moriarty'):
    env = np.zeros(frames)
    for c in TL['chunks']:
        if c.get('who', 'narrator') != who: continue
        a, e = int(c['start'] * FPS), int(c['end'] * FPS) + 1
        seg = rms[a:e]; ref = np.percentile(seg, 92) + 1e-9
        env[a:e] = np.clip((seg / ref - 0.12) / 0.88, 0, 1)
    out[who] = [round(float(v), 3) for v in env]
json.dump(out, open(os.path.join(FILM, 'mouth.json'), 'w'), separators=(',', ':'))
print('mouth.json', frames, 'frames; holmes mean', round(float(np.mean([v for v in out['holmes'] if v > 0])), 2))
