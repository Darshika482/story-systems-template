#!/usr/bin/env python3
"""Episode 2: music bed and sound effects, synthesised from scratch with numpy (no samples, no services).

    python3 ep2/audio/score.py      ->  ep2/audio/bed.wav  (48 kHz stereo: music + effects, ducked under the narration)

The narration stays in narration.wav; ep2/encode.sh mixes the two.
Effects are placed from timeline.json (the words) and cues.json (the same beat times film.js animates on).
The film loops (its last frame is its first), so the bed does too: whatever rings past the end is folded onto the start.
"""
import json, os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.dirname(HERE)
SR = 48000
rng = np.random.default_rng(11)

TL = json.load(open(os.path.join(FILM, 'timeline.json')))
chunks = {c['key']: c for c in TL['chunks']}
DUR = round(TL['duration'] * 30) / 30          # whole frames, as film.js counts them
N = int(round(DUR * SR))
WRAP = 4.0                                     # seconds of tail rendered past the end, then folded onto the start
def T(k, frac=0.0):
    c = chunks[k]; return c['start'] + (c['end'] - c['start']) * frac
def TE(k): return chunks[k]['end']
C = json.load(open(os.path.join(FILM, 'cues.json')))

music = np.zeros((2, N + int(WRAP * SR)))
sfx = np.zeros((2, N + int(WRAP * SR)))

def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(d * SR)) / SR

def put(buf, t0, x, gain=1.0, pan=0.0):
    """Add mono x at time t0 (s) with equal-power pan (-1 left .. 1 right)."""
    i0, n = int(t0 * SR), buf.shape[1]
    if i0 >= n or len(x) == 0: return
    if i0 < 0: x = x[-i0:]; i0 = 0
    x = x[:n - i0]
    a = (pan + 1) * np.pi / 4
    buf[0, i0:i0 + len(x)] += x * gain * np.cos(a)
    buf[1, i0:i0 + len(x)] += x * gain * np.sin(a)

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))

def env(d, a=0.005, r=None, curve=6.0):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4))
    return e * np.exp(-curve * t / d) if r is None else e * np.exp(-t / r)

def noise(d): return rng.standard_normal(int(d * SR))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def mix_(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out

# ------------------------------------------------------------------ instruments
def pluck(f, d=0.5, bright=0.7):
    t = tt(d); x = np.zeros_like(t)
    for k in range(1, 12):
        if f * k > 9000: break
        x += (1 / k) ** 1.1 * bright ** (k - 1) * np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6.28)) * np.exp(-(4 + 3 * k) * t)
    return x * np.minimum(1, t / 0.002)

def bell(f, d=1.2, partials=((1, 1, 2.2), (2.0, 0.25, 5), (3.0, 0.08, 7), (4.07, 0.18, 9))):
    t = tt(d); x = np.zeros_like(t)
    for r, a, dec in partials: x += a * np.sin(2 * np.pi * f * r * t) * np.exp(-dec * t)
    return x * np.minimum(1, t / 0.002)

def marimba(f, d=0.6): return bell(f, d, ((1, 1, 6), (3.93, 0.25, 16), (9.2, 0.05, 30)))
def musicbox(f, d=1.6): return bell(f, d, ((1, 1, 1.8), (2.0, 0.3, 4), (5.4, 0.12, 9), (8.9, 0.05, 14)))
def shaker(d=0.07): return band(noise(d), 5000, 14000) * env(d, 0.004, curve=9)

def pad(freqs, d, a=1.5, rel=1.5):
    t = tt(d); x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.004, 0.0, 0.004):
            for k in range(1, 6): x += (1 / k) ** 1.6 * np.sin(2 * np.pi * f * (1 + det) * k * t + rng.uniform(0, 6.28))
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / rel)
    return x / (len(freqs) * 6) * e * (0.85 + 0.15 * np.sin(2 * np.pi * 0.23 * t))

def kick(d=0.22):
    t = tt(d); return np.sin(2 * np.pi * np.cumsum(55 * (1 + 2.2 * np.exp(-t * 40))) / SR) * env(d, 0.001, curve=7)

def snap_(d=0.12):   # a soft rim / finger snap
    x = band(noise(d), 1200, 7000) * env(d, 0.0008, curve=14); return x + 0.3 * np.sin(2 * np.pi * 1900 * tt(d)) * env(d, 0.0008, curve=30)

# ------------------------------------------------------------------ the score
BEAT = 0.6                      # 100 bpm
GRID0 = C['POP']                # the groove lands with the tent
PROG = [  # (bass root, fifth, walk-up)  Dm - Bb - Gm - A
    (38, 45, 44), (34, 41, 42), (43, 38, 44), (45, 40, 37)]
SUNNY = [(38, 45, 44), (43, 38, 42), (36, 43, 42), (45, 40, 37)]   # Dm - G - C - A: brighter for Sunday
MOTIF = [
    [(0, 74), (1, 77), (1.5, 76), (2, 74), (3, 69)],
    [(0, 70), (1, 74), (1.5, 72), (2, 70), (3, 65)],
    [(0, 67), (0.5, 70), (1, 74), (2, 72), (3, 70)],
    [(0, 69), (1, 73), (1.5, 76), (2, 73), (3.5, 69)]]
SAD = [[(0, 74), (2, 72), (3, 70)], [(0, 70), (2, 69), (3, 67)], [(0, 67), (2, 65), (3, 64)], [(0, 69), (2, 61)]]

def section(t):
    if t < GRID0 - 0.01: return 'intro'
    if t < C['DZ0'] - 0.1: return 'day'
    if t < C['RP1'] - 0.01: return None             # the vertigo, the rewind and the replay have their own sound
    if t < C['DARK']: return 'day'
    if t < C['LAMP_ON']: return 'night'
    if t < C['LAMP_OFF']: return 'lamp'
    if t < C['SUNDAY']: return 'night'
    if t < C['RING']: return 'sunday'
    if t < C['SNATCH']: return None                 # the scam call: drone and heartbeat
    if t < C['SWAP1'] - 0.1: return 'heist'
    if t < C['NEXTWEEK']: return 'sad'
    if t < C['SEAM'] - 0.65: return 'day'
    return None

for n in range(int((C['SEAM'] - GRID0) / BEAT) + 1):
    tb = GRID0 + n * BEAT; sec = section(tb)
    if sec is None: continue
    bt, bar = n % 4, n // 4
    prog = SUNNY if sec == 'sunday' else PROG
    root, fifth, walk = prog[bar % 4]
    motif = MOTIF[bar % 4]
    on_motif = [(b - bt, m) for b, m in motif if int(b) == bt]
    if sec in ('day', 'sunday'):
        put(music, tb, pluck(mtof(root if bt % 2 == 0 else fifth), 0.45), 0.55)
        if bt == 3: put(music, tb + BEAT / 2, pluck(mtof(walk), 0.4), 0.4)
        put(music, tb + BEAT / 2, shaker(), 0.08, -0.5); put(music, tb + BEAT * 0.75, shaker(0.05), 0.04, -0.5)
        if bt in (0, 2): put(music, tb, kick(), 0.18)
        if bt in (1, 3): put(music, tb, snap_(), 0.07, 0.3)
        if sec == 'sunday' or (bar // 4) % 2 == 1:
            for b, m in on_motif: put(music, tb + b * BEAT, marimba(mtof(m + (5 if sec == 'sunday' and m % 12 == 5 else 0))), 0.2, 0.35)
    elif sec in ('night', 'lamp'):
        if bt in (0, 2): put(music, tb, pluck(mtof(root if bt == 0 else fifth), 0.8, 0.45), 0.42)
        if bar % 2 == 0 or sec == 'lamp':
            for b, m in on_motif: put(music, tb + b * BEAT, musicbox(mtof(m + 12)), 0.07 if sec == 'night' else 0.09, 0.4)
    elif sec == 'heist':
        for k in (0, 0.5):
            put(music, tb + k * BEAT, pluck(mtof(root if k == 0 else fifth), 0.22, 0.6), 0.42 if k == 0 else 0.3)
        put(music, tb + BEAT / 2, shaker(0.05), 0.06, -0.5)
        if bt in (0, 2): put(music, tb, kick(), 0.16)
        if bar % 2 == 1:
            for b, m in on_motif[:2]: put(music, tb + b * BEAT, marimba(mtof(m - 12)), 0.16, 0.3)
    elif sec == 'sad':
        if bt == 0: put(music, tb, pluck(mtof(root), 1.6, 0.35), 0.35)
        for b, m in SAD[bar % 4]:
            if int(b) == bt: put(music, tb + (b - bt) * BEAT, musicbox(mtof(m + 12), 2.2), 0.1, -0.2)

# the intro: a light pad under Holmes walking in (also what the sky at the end rings into)
put(music, -0.2, pad([mtof(50), mtof(57), mtof(62)], GRID0 + 1.0, 0.6, 1.2), 0.18)
# the doorway: a held, uneasy chord through the dolly zoom
put(music, C['DZ0'] - 0.1, pad([mtof(50), mtof(56), mtof(62), mtof(68)], C['RW0'] - C['DZ0'] + 0.5, 0.3, 0.4), 0.3)
# the replay: half-time music box over a pad
r0 = C['RW1']
put(music, r0, pad([mtof(50), mtof(53), mtof(57)], C['RP1'] - r0 + 0.6, 0.4, 0.6), 0.16)
for i, (b, m) in enumerate(MOTIF[0] + MOTIF[1]):
    t = r0 + (b + 4 * (i >= len(MOTIF[0]))) * BEAT * 0.55
    if t < C['RP1'] - 0.1: put(music, t, musicbox(mtof(m + 12), 1.8), 0.12, 0.3)
# night pad; the lamp warms it
put(music, C['DARK'] + 0.1, pad([mtof(38), mtof(45), mtof(53)], C['LAMP_ON'] - C['DARK'] + 0.4, 1.2, 0.5), 0.2)
put(music, C['LAMP_ON'], pad([mtof(50), mtof(53), mtof(57), mtof(60)], C['LAMP_OFF'] - C['LAMP_ON'] + 0.4, 0.3, 0.6), 0.16)
put(music, C['LAMP_OFF'], pad([mtof(38), mtof(45), mtof(53)], C['SUNDAY'] - C['LAMP_OFF'] + 0.6, 0.6, 0.8), 0.2)
# the scam call: a low drone and a heartbeat, then the snatch
d0, d1 = C['RING'] + 0.3, C['SNATCH'] + 0.3
put(music, d0, pad([mtof(38), mtof(45), mtof(51)], d1 - d0, 1.2, 0.3), 0.33)
k = d0 + 0.3
while k < d1 - 0.35:   # a heartbeat that quickens toward the OTP
    put(music, k, np.sin(2 * np.pi * 55 * tt(0.25)) * env(0.25, 0.004, curve=10), 0.33)
    put(music, k + 0.22, np.sin(2 * np.pi * 52 * tt(0.2)) * env(0.2, 0.004, curve=10), 0.2)
    k += 0.85 - 0.3 * (k - d0) / (d1 - d0)
# the scammer's flat: a cold pad under his crying
put(music, C['SWAP1'] + 0.2, pad([mtof(38), mtof(41), mtof(45)], C['NEXTWEEK'] - C['SWAP1'], 1.0, 0.4), 0.2)
# the ending: Holmes snaps, the tent folds; the groove stops, and a bright chord rises with the camera into the sky
for m, g in ((62, 0.2), (66, 0.15), (69, 0.14), (74, 0.1)):
    put(music, C['CATCH'], musicbox(mtof(m), 2.4), g)
s0 = C['SEAM'] - 1.6
put(music, s0, pad([mtof(50), mtof(57), mtof(62), mtof(66)], DUR + 1.4 - s0, 1.2, 1.4), 0.2)

# ------------------------------------------------------------------ effects
def whoosh(d=0.6, lo=300, hi=3000, peak=0.5):
    x = band(noise(d), lo, hi); t = tt(d)
    e = np.where(t < d * peak, (t / (d * peak)) ** 2, ((d - t) / (d * (1 - peak))) ** 1.5)
    return norm(x * e)

def pop(f0=900, f1=260, d=0.07):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.002, curve=5)

def click(f=3200, d=0.04):
    return (band(noise(d), 2000, 9000) * 0.4 + np.sin(2 * np.pi * f * tt(d))) * env(d, 0.0005, curve=12)

def thump(f=80, d=0.25):
    t = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.8 * np.exp(-t * 30))) / SR) * env(d, 0.002, curve=8)

def beep(f=1000, d=0.12):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(6 * np.pi * f * t)
    return x * np.minimum(1, np.minimum(t, d - t) / 0.004)

def rustle(d=0.6):
    x = band(noise(d), 900, 6000); t = tt(d)
    g = np.interp(t, np.linspace(0, d, 12), np.abs(rng.standard_normal(12)))
    return norm(x * g * np.minimum(1, np.minimum(t, d - t) / 0.05))

def sparkle():
    out = np.zeros(int(0.6 * SR))
    for i, f in enumerate((2637, 3136, 3951)):
        y = bell(f, 0.4, ((1, 1, 9), (2.0, 0.2, 14))); s = int(i * 0.06 * SR); out[s:s + len(y)] += y[:len(out) - s]
    return out / 2

def sting(notes=(86, 93, 74), low=55):
    x = np.zeros(int(1.0 * SR))
    for m in notes: x += bell(mtof(m), 1.0) * 0.4
    th = thump(low, 0.4); x[:len(th)] += th * 0.9
    return norm(x)

def rumble(d, lo=25, hi=160):
    x = band(noise(d), lo, hi); t = tt(d); return norm(x * np.sin(np.pi * t / d) ** 1.2)

def crickets(t0, t1, gain):
    t = t0
    while t < t1:
        f = rng.uniform(4300, 4900); burst = np.zeros(int(0.16 * SR))
        for k in range(3):
            y = np.sin(2 * np.pi * f * tt(0.035)) * np.sin(np.pi * tt(0.035) / 0.035); s = int(k * 0.05 * SR); burst[s:s + len(y)] += y
        put(sfx, t, burst, gain * min(1, (t - t0) / 0.8, (t1 - t) / 0.8) * rng.uniform(0.5, 1), rng.uniform(-0.8, 0.8))
        t += rng.uniform(0.25, 0.55)

def birds(t0, t1, gain):
    t = t0
    while t < t1:
        d = rng.uniform(0.06, 0.14); f0 = rng.uniform(2600, 3800); f1 = f0 * rng.uniform(1.2, 1.6)
        tw = tt(d); f = f0 + (f1 - f0) * np.sin(np.pi * tw / d)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tw / d)
        for r in range(rng.integers(1, 4)): put(sfx, t + r * (d + 0.03), y, gain * min(1, (t - t0) / 0.8, (t1 - t) / 0.8), rng.uniform(-0.7, 0.7))
        t += rng.uniform(0.35, 0.9)

def footsteps(t0, t1, step=0.45, gain=0.3, soft=False):
    for k, t in enumerate(np.arange(t0, t1, step)):
        scuff = band(noise(0.05), 800 if not soft else 400, 4000 if not soft else 1800) * env(0.05, 0.001, curve=10)
        s = thump(rng.uniform(90, 120), 0.09); s[:len(scuff)] += 0.3 * scuff[:len(s)]
        put(sfx, t, s, gain, -0.2 if k % 2 else 0.2)

def ticks(t0, t1, rate0, rate1=None, gain=0.12, f=2400):
    t = t0; rate1 = rate1 or rate0
    while t < t1:
        put(sfx, t, click(f, 0.02), gain, 0.3); u = (t - t0) / max(t1 - t0, 1e-6); t += 1 / (rate0 + (rate1 - rate0) * u)

def ringtone(t0, t1, gain=0.12, f=(1320, 1660)):
    t = t0
    while t < t1:
        for k in range(6): put(sfx, t + k * 0.07, beep(f[k % 2], 0.06), gain, 0.25)
        t += 0.9

def ringback(t0, t1, gain=0.08):
    t = t0
    while t < t1:
        d = min(0.9, t1 - t); x = (np.sin(2 * np.pi * 440 * tt(d)) + np.sin(2 * np.pi * 480 * tt(d))) * np.minimum(1, np.minimum(tt(d), d - tt(d)) / 0.01)
        put(sfx, t, x, gain, 0.2); t += 1.8

def hum(d, f=60, lo=40, hi=900):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7)) + 0.15 * band(noise(d), 200, 2000)
    return band(x, lo, hi) * np.minimum(1, np.minimum(t, d - t) / 0.08) / 3

def tape(d, up=True):
    """tape winding: wobbling, rising squeal over hiss"""
    t = tt(d); f = (300 if up else 1500) * (5 if up else 0.2) ** (t / d) * (1 + 0.15 * np.sin(2 * np.pi * 23 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + band(noise(d), 1500, 9000) * 0.6
    return x * np.minimum(1, np.minimum(t, d - t) / 0.02)

def stamp():
    return norm(mix_(thump(70, 0.35), band(noise(0.12), 300, 3000) * env(0.12, 0.001, curve=10) * 0.8))

def sniff(d=0.25):
    x = band(noise(d), 1500, 6000); t = tt(d); return norm(x * np.sin(np.pi * t / d) ** 2)

def buzzer(d=0.35):
    t = tt(d); x = np.sign(np.sin(2 * np.pi * 110 * t)) + np.sign(np.sin(2 * np.pi * 116 * t))
    return band(x, 80, 2500) * np.minimum(1, np.minimum(t, d - t) / 0.01) / 2

def squish():   # something gross: a wobbling downward bloop
    d = 0.5; t = tt(d); f = 420 * (0.4) ** (t / d) * (1 + 0.2 * np.sin(2 * np.pi * 18 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.01, curve=3)

def vertigo(d):
    t = tt(d); f = 220 * 2 ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    return x * (t / d) ** 1.5 * np.minimum(1, (d - t) / 0.05) * 0.6

# 0. Holmes walks in (this also carries on from the end) and throws the bag; the tent springs up
footsteps(C['WALKOFF'], DUR + C['THROW'] - 0.3, 0.42, 0.22)       # the walk-off at the end, then the walk-in at the start
put(sfx, C['THROW'] - 0.08, whoosh(0.5, 400, 4000, 0.4), 0.35)
put(sfx, C['POP'], thump(65, 0.3), 0.45); put(sfx, C['POP'] + 0.02, pop(300, 900, 0.12), 0.4)
put(sfx, C['POP'] + 0.02, band(noise(0.5), 300, 3000) * env(0.5, 0.005, curve=6), 0.18)   # dust
put(sfx, C['POP'] + 0.05, rustle(0.5), 0.12)
put(sfx, T('solves') + 0.1, sting((81, 86, 74), 60), 0.22)
# 1. across the yard and in; YOU hunting for the keys
footsteps(C['POP'] + 0.5, T('door') + 0.6, 0.42, 0.24)
for k in range(5): put(sfx, T('keys') + k * 0.16, rustle(0.12), 0.07, -0.3)               # patting pockets
put(sfx, T('again') + 0.1, whoosh(0.45, 300, 3000, 0.4), 0.3, -0.2)                       # the cushion flies
put(sfx, T('again') + 0.55, thump(110, 0.15), 0.25, -0.3)
footsteps(T('door') + 0.3, T('door') + 1.0, 0.36, 0.18, soft=True)
put(sfx, T('did') - 0.3, click(2000, 0.03), 0.1)
# 2. the doorway: vertigo, then the rewind, a clunk, and the replay
put(sfx, C['DZ0'], vertigo(C['DZ1'] - C['DZ0'] + 0.2), 0.16)
put(sfx, C['DZ0'], whoosh(C['DZ1'] - C['DZ0'] + 0.3, 150, 1500, 0.7), 0.25)
put(sfx, C['RW0'], tape(C['RW1'] - C['RW0'], True), 0.18)
put(sfx, C['RW1'] - 0.02, mix_(thump(140, 0.08), click(900, 0.05)), 0.35)
put(sfx, C['RW1'] + 0.08, tape(0.35, False), 0.08)
put(sfx, C['RW1'] + 0.15, pop(500, 900, 0.09), 0.3, 0.2)                                   # the memory bubble
put(sfx, C['THRESH'] - 0.02, mix_(pop(900, 200, 0.12), band(noise(0.3), 1000, 6000) * env(0.3, 0.002, curve=8) * 0.5), 0.4)   # ...pops
put(sfx, C['THRESH'] + 0.15, pop(600, 1100, 0.07), 0.25, 0.2)                              # "?"
footsteps(C['RW1'] + 0.2, C['RP1'], 0.62, 0.12, soft=True)
# 3. the kitchen: the bubble comes back; the fridge
footsteps(T('kitchen') + 0.1, T('remember') + 0.1, 0.38, 0.16, soft=True)
put(sfx, T('remember') + 0.05, pop(500, 900, 0.09), 0.3, 0.2)
put(sfx, T('remember') + 0.25, bell(1568, 0.6, ((1, 1, 6), (2.76, 0.3, 12))), 0.2, 0.3)
put(sfx, C['FOPEN'] - 0.02, mix_(pop(200, 90, 0.08), band(noise(0.2), 300, 2500) * env(0.2, 0.003, curve=6) * 0.4), 0.4)   # the seal
put(sfx, C['FOPEN'] + 0.05, hum(C['FSHUT1'] - C['FOPEN'], 60, 40, 900), 0.2)
put(sfx, C['FOPEN'] + 0.2, sparkle(), 0.12)
for k in range(5): put(sfx, C['GRAB_K'] + k * 0.05, bell(rng.uniform(3500, 5200), 0.25, ((1, 1, 14), (2.7, 0.4, 20))), 0.1, 0.1)   # keys
put(sfx, T('noodles', 0.35), squish(), 0.3)
put(sfx, T('noodles', 0.62), whoosh(0.35, 400, 3000, 0.3), 0.2)                         # recoil
put(sfx, T('notices') - 0.15, sparkle(), 0.2, -0.3)                                         # the magnifier
put(sfx, T('notices', 0.4), sting((79, 84, 72), 50), 0.25)
put(sfx, C['FSHUT1'] - 0.05, mix_(thump(60, 0.3), click(500, 0.04) * 0.5), 0.5)             # the door shuts on us
# 4. night: crickets, the clock, tomorrow circling
crickets(C['DARK'] + 0.2, C['SUNDAY'], 0.04)
ticks(C['DARK'] + 0.3, C['LAMP_ON'] - 0.1, 1.0, gain=0.06, f=1800)
for i in range(4): put(sfx, T('night') + 0.4 + i * 0.3, pop(500 + 120 * i, 900 + 150 * i, 0.08), 0.22, -0.4 + 0.25 * i)
put(sfx, C['LAMP_ON'] - 0.02, click(1500, 0.05), 0.35, -0.2)
for k, t in enumerate(np.arange(T('list', 0.62), TE('list') + 0.1, 0.11)):                    # pencil
    put(sfx, t, band(noise(0.08), 2500, 8000) * env(0.08, 0.005, curve=4), 0.06, 0.1)
put(sfx, T('list', 0.66), whoosh(0.5, 600, 6000, 0.8), 0.22)                                # worries sucked into the paper
put(sfx, T('list', 0.95), pop(900, 300, 0.07), 0.25)
put(sfx, T('letsgo') + 0.55, mix_(thump(90, 0.2), rustle(0.4) * 0.4), 0.3)                 # flop
put(sfx, C['LAMP_OFF'] - 0.02, click(1300, 0.05), 0.35, -0.2)
put(sfx, T('asleep') + 0.2, musicbox(mtof(81), 1.2), 0.08, 0.3)
# 5. he reads the list; turns the pages; calls Mom; the noodles come out
put(sfx, T('reads') - 0.35, rustle(0.4), 0.12)
for t in (T('callmom', 0.5), T('callmom', 0.78)): put(sfx, t - 0.05, mix_(whoosh(0.18, 1500, 8000, 0.3), rustle(0.15) * 0.5), 0.2)
put(sfx, T('callmom', 0.85), sting((74, 81, 69), 45), 0.2)
for k, f in enumerate((1209, 1336, 1477)): put(sfx, T('calls') - 0.2 + k * 0.13, beep(f, 0.08), 0.08, 0.2)
ringback(T('calls') + 0.3, T('tells') - 0.05, 0.05)
put(sfx, T('tells') + 0.1, rustle(0.4), 0.12, 0.2)
put(sfx, T('tells') + 0.6, bell(1047, 0.6, ((1, 1, 6), (2.0, 0.3, 9))), 0.18, 0.3)
put(sfx, T('tells', 0.75), squish(), 0.2)
# 6. out of the window into Sunday
# Mom picks up: a bubble pop and a little music-box hello; her laugh, her kiss; then in through her bubble to Sunday
put(sfx, C['MOM1'], pop(600, 1100, 0.09), 0.3, -0.3); put(sfx, C['MOM1'] + 0.08, sparkle(), 0.1, -0.3)
for i, m in enumerate([79, 83, 86, 91]): put(music, C['MOM1'] + 0.15 + i * 0.12, musicbox(mtof(m), 1.2), 0.1, -0.2)
for i, m in enumerate([86, 88, 91]): put(music, T('tells') + 1.4 + i * 0.1, musicbox(mtof(m), 1.0), 0.09, -0.2)
put(sfx, C['SUNDAY'] - 1.3, whoosh(1.4, 250, 2500, 0.65), 0.25)
birds(C['SUNDAY'] + 0.3, C['RING'] + 0.2, 0.035)
birds(C['NEXTWEEK'] + 0.5, C['SWAP2'], 0.02)
birds(C['SWAP2'] + 0.3, DUR + 2.0, 0.03)
put(sfx, C['SUNDAY'] + 0.2, pop(500, 900, 0.08), 0.2, 0.3); put(sfx, C['SUNDAY'] + 0.4, sparkle(), 0.12, -0.3)
put(sfx, T('notyou'), pluck(mtof(62), 1.4, 0.4), 0.3); put(sfx, T('notyou') + 0.35, pluck(mtof(57), 1.4, 0.4), 0.26)
# 7. the "bank" calls
ringtone(C['RING'] - 0.05, C['RING'] + 0.5, 0.1)
put(sfx, C['RING'] + 0.55, click(2200, 0.03), 0.15)
put(sfx, T('blocked') + 0.2, mix_(pop(400, 900, 0.07), beep(880, 0.1) * 0.5), 0.25)
put(sfx, T('otp', 0.3), mix_(beep(1568, 0.07), beep(2093, 0.1)), 0.12, 0.2)                # the SMS
ticks(T('otp', 0.3), C['SNATCH'], 2.0, 3.0, 0.06)
# 8. Holmes takes the phone; the rule; the countdown he turns on them
put(sfx, C['SNATCH'] - 0.1, whoosh(0.3, 500, 5000, 0.3), 0.4); put(sfx, C['SNATCH'], click(1800, 0.04), 0.25)
put(sfx, T('never', 0.25), stamp(), 0.5)
ticks(T('hurry') + 0.1, TE('rush') + 0.2, 2.5, 7.0, 0.08)
for i in range(3): put(sfx, T('rush') + i * 0.08, pop(600 + 100 * i, 1000, 0.06), 0.18, -0.4 + 0.4 * i)
put(sfx, C['SWAP1'] - 0.6, whoosh(0.65, 300, 9000, 0.9), 0.35)
put(sfx, C['SWAP1'], sparkle(), 0.15)
# 9. the scammer's flat: the hum of the monitors, forty minutes, the crying, his own mom
put(sfx, C['SWAP1'], hum(C['NEXTWEEK'] - C['SWAP1'], 50, 40, 1200), 0.12)
ticks(T('forty') + 0.4, TE('forty') + 0.3, 2.0, 14.0, 0.07, 1600)
for k, t in enumerate(np.arange(T('crying'), C['NEXTWEEK'] - 0.3, 0.55)): put(sfx, t + rng.uniform(-0.05, 0.05), sniff(rng.uniform(0.18, 0.3)), 0.12, -0.1)
for k, f in enumerate((1336, 1209, 1477, 1336)): put(sfx, T('ownmom') - 0.15 + k * 0.1, beep(f, 0.07), 0.07, -0.2)
put(sfx, T('ownmom') + 0.2, pop(500, 900, 0.08), 0.2, -0.3)
# 10. next week: the whip, the cushions, the lost keys, Holmes on the phone
put(sfx, C['NEXTWEEK'] - 0.25, whoosh(0.6, 300, 5000, 0.5), 0.4)
for t in (T('notscam') - 0.1, T('notscam') + 0.35): put(sfx, t, whoosh(0.35, 400, 3000, 0.4), 0.25, 0.3); put(sfx, t + 0.35, thump(110, 0.15), 0.2, 0.3)
put(sfx, T('lostkeys') + 0.1, buzzer(), 0.18)
put(sfx, C['SWAP2'] - 0.55, whoosh(0.6, 300, 9000, 0.9), 0.35)
put(sfx, C['SWAP2'], sparkle(), 0.15)
# 11. the snap, the tent folds into its bag, which flies into his hand; off he goes; up into the sky
put(sfx, C['FOLD'] - 0.06, snap_(0.1), 0.5, 0.2)
put(sfx, C['FOLD'], mix_(whoosh(0.35, 200, 3000, 0.6), pop(900, 250, 0.14) * 0.6), 0.4)
put(sfx, C['FOLD'] + 0.25, whoosh(C['CATCH'] - C['FOLD'] - 0.2, 400, 4000, 0.6), 0.3, 0.2)
put(sfx, C['CATCH'], mix_(thump(120, 0.12), rustle(0.25) * 0.4), 0.35, 0.2)
put(sfx, C['SEAM'] - 1.2, whoosh(2.2, 200, 3000, 0.55), 0.2)

# ------------------------------------------------------------------ duck the music under the voice, write
# the voice: where the timeline says the words are (10 ms frames), smoothed with a quick attack and a slow release
vo = np.zeros(int(DUR * 100) + 1)
for c in TL['chunks']: vo[int(c['start'] * 100):int(c['end'] * 100) + 1] = 1
sm = np.zeros_like(vo); a_att, a_rel = 1 - np.exp(-1 / 4), 1 - np.exp(-1 / 30)
for i in range(1, len(vo)):
    sm[i] = sm[i - 1] + (a_att if vo[i] > sm[i - 1] else a_rel) * (vo[i] - sm[i - 1])
duck = 1 - 0.5 * sm
dk = np.interp(np.arange(music.shape[1]) / SR, np.arange(len(duck)) / 100, duck)
dk[N:] = np.interp(np.arange(music.shape[1] - N) / SR, np.arange(len(duck)) / 100, duck)   # the tail lands on the start: duck it with the start's voice

bed = music * 0.3 * dk + sfx * 0.7
bed[:, :bed.shape[1] - N] += bed[:, N:]; bed = bed[:, :N]          # fold the tail onto the start: the loop has no seam
peak = np.abs(bed).max(); bed *= min(1, 0.6 / peak)
pcm = (np.clip(bed, -1, 1).T * 32767).astype(np.int16)
with wave.open(os.path.join(HERE, 'bed.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f'bed.wav: {DUR:.2f}s, music peak {np.abs(music).max():.2f}, sfx peak {np.abs(sfx).max():.2f}, mix peak {peak:.2f}')
