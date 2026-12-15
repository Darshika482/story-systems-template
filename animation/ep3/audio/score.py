#!/usr/bin/env python3
"""Episode 3: music bed and sound effects, synthesised from scratch with numpy (no samples, no services).

    python3 ep3/audio/score.py      ->  ep3/audio/bed.wav  (48 kHz stereo: music + effects, ducked under the narration)

The narration stays in narration.wav; ep3/encode.sh mixes the two.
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
BEAT = 60 / 108                 # 108 bpm: brisk, like the voice
GRID0 = 0.35                    # the groove starts with the first word
PROG = [(38, 45, 44), (34, 41, 42), (43, 38, 44), (45, 40, 37)]       # Dm - Bb - Gm - A
SUNNY = [(38, 45, 44), (43, 38, 42), (36, 43, 42), (45, 40, 37)]      # Dm - G - C - A
MOTIF = [
    [(0, 74), (1, 77), (1.5, 76), (2, 74), (3, 69)],
    [(0, 70), (1, 74), (1.5, 72), (2, 70), (3, 65)],
    [(0, 67), (0.5, 70), (1, 74), (2, 72), (3, 70)],
    [(0, 69), (1, 73), (1.5, 76), (2, 73), (3.5, 69)]]

def section(t):
    if t < C['P1'] - 0.3: return 'day'
    if t < C['LAPSE0']: return 'kitchen'
    if t < C['LAPSE1'] + 0.2: return None           # the time-lapse has its own sound
    if t < T('eyes'): return None                   # the violin
    if t < C['P2'] - 0.3: return 'night'
    if t < C['P3'] - 0.3: return 'friday'
    if t < C['CARD0']: return 'golden'
    if t < C['CRANE0']: return 'day'
    if t < C['TELE'] + 0.5: return None
    if t < C['SEAM'] - 1.0: return 'lamp'
    return None

for n in range(int((DUR - GRID0) / BEAT) + 1):
    tb = GRID0 + n * BEAT; sec = section(tb)
    if sec is None: continue
    bt, bar = n % 4, n // 4
    prog = SUNNY if sec == 'golden' else PROG
    root, fifth, walk = prog[bar % 4]
    on_motif = [(b - bt, m) for b, m in MOTIF[bar % 4] if int(b) == bt]
    if sec in ('day', 'kitchen', 'golden'):
        put(music, tb, pluck(mtof(root if bt % 2 == 0 else fifth), 0.45), 0.55)
        if bt == 3: put(music, tb + BEAT / 2, pluck(mtof(walk), 0.4), 0.4)
        put(music, tb + BEAT / 2, shaker(), 0.08, -0.5); put(music, tb + BEAT * 0.75, shaker(0.05), 0.04, -0.5)
        if bt in (0, 2): put(music, tb, kick(), 0.18)
        if bt in (1, 3): put(music, tb, snap_(), 0.07, 0.3)
        if sec == 'golden' or (bar // 2) % 2 == 1:
            for b, m in on_motif: put(music, tb + b * BEAT, marimba(mtof(m)), 0.2, 0.35)
    elif sec == 'friday':
        for k in (0, 0.5):
            put(music, tb + k * BEAT, pluck(mtof(root if k == 0 else fifth), 0.22, 0.6), 0.42 if k == 0 else 0.3)
        put(music, tb + BEAT / 2, shaker(0.05), 0.06, -0.5)
        if bt in (0, 2): put(music, tb, kick(), 0.16)
        if bt in (1, 3): put(music, tb, snap_(), 0.06, 0.3)
        if bar % 2 == 1:
            for b, m in on_motif: put(music, tb + b * BEAT, marimba(mtof(m)), 0.17, 0.3)
    elif sec in ('night', 'lamp'):
        if bt in (0, 2): put(music, tb, pluck(mtof(root if bt == 0 else fifth), 0.8, 0.45), 0.42)
        for b, m in on_motif: put(music, tb + b * BEAT, musicbox(mtof(m + 12)), 0.07 if sec == 'night' else 0.09, 0.4)

def violin(f, d, vib=5.5):
    """a bowed string: a band-limited saw with delayed vibrato and a soft bow attack"""
    t = tt(d); fv = f * (1 + 0.006 * np.minimum(1, t / 0.25) * np.sin(2 * np.pi * vib * t))
    ph = 2 * np.pi * np.cumsum(fv) / SR; x = np.zeros_like(t)
    for k in range(1, 14):
        if f * k > 10000: break
        x += np.sin(k * ph) / k * (1.0 if k < 4 else 0.7)
    x = band(x + 0.02 * band(noise(d), 2000, 7000), 200, 6000)
    return x * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.12)

# the kitchen time-lapse: a rising pad and a clock gone mad
put(music, C['LAPSE0'] - 0.1, pad([mtof(50), mtof(57), mtof(62)], C['LAPSE1'] - C['LAPSE0'] + 0.6, 0.3, 0.4), 0.25)
# 3 A.M.: Holmes plays (a slow line in D minor over a low pad)
v0 = C['LAPSE1'] + 0.2
put(music, v0, pad([mtof(38), mtof(45), mtof(53)], T('eyes') - v0 + 0.6, 0.6, 0.6), 0.16)
for i, (m, d) in enumerate([(74, 0.5), (77, 0.25), (76, 0.25), (74, 0.5), (72, 0.5), (74, 0.75), (69, 0.5), (70, 0.5), (69, 0.75)]):
    t = v0 + sum(dd for _, dd in [(74, 0.5), (77, 0.25), (76, 0.25), (74, 0.5), (72, 0.5), (74, 0.75), (69, 0.5), (70, 0.5), (69, 0.75)][:i])
    if t < T('eyes') + 0.2: put(music, t, violin(mtof(m), d + 0.1), 0.2, 0.2)
# the crane into the night sky: a held chord
put(music, C['CRANE0'], pad([mtof(50), mtof(57), mtof(62), mtof(66)], C['TELE'] - C['CRANE0'] + 1.2, 0.6, 0.8), 0.2)
# 'lost': a tender music-box phrase
for i, m in enumerate([74, 77, 81, 79, 77, 74]): put(music, T('lost', 0.3) + i * 0.32, musicbox(mtof(m + 12), 1.4), 0.1, 0.2)
# into the page: a bright chord rises into the white, and rings on into the opening
s0 = C['SEAM'] - 1.6
put(music, s0, pad([mtof(50), mtof(57), mtof(62), mtof(66)], DUR + 1.4 - s0, 1.0, 1.2), 0.2)
for m, g in ((74, 0.12), (78, 0.1), (81, 0.09), (86, 0.07)): put(music, C['SEAM'] - 0.15, musicbox(mtof(m), 2.4), g)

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

def bark():
    d = 0.14; t = tt(d); f = 760 * (0.55) ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * band(noise(d), 600, 3000)
    return norm(x * env(d, 0.004, curve=5))

def clink(f=None):
    f = f or rng.uniform(3000, 4200)
    return norm(mix_(bell(f, 0.35, ((1, 1, 12), (2.71, 0.5, 18), (5.1, 0.2, 26))), click(f * 0.8, 0.02) * 0.4))

def engine(d, f0=80, f1=60):
    t = tt(d); f = f0 + (f1 - f0) * t / d + 6 * np.sin(2 * np.pi * 7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) / k for k in range(1, 9))
    return band(x + 0.2 * noise(d), 50, 2200) * np.minimum(1, np.minimum(t, d - t) / 0.15) / 3

def bubbling(t0, t1, gain, pan=0.2):
    t = t0
    while t < t1:
        f0 = rng.uniform(500, 1100); put(sfx, t, pop(f0, f0 * rng.uniform(1.4, 2.2), rng.uniform(0.03, 0.06)), gain * rng.uniform(0.5, 1), pan)
        t += rng.uniform(0.05, 0.16)

def typing(t0, t1, gain=0.07, pan=0.1):
    t = t0
    while t < t1:
        put(sfx, t, click(rng.uniform(2600, 3800), 0.02), gain * rng.uniform(0.6, 1), pan); t += rng.uniform(0.07, 0.14)

# 0. the page; "he needs a Watson"
put(sfx, 0.0, rustle(0.4), 0.05)
put(sfx, T('hook', 0.92), sting((81, 86, 74), 60), 0.2)
# 1. back home: the bubble; off to the gate, the crane over the fence
put(sfx, T('watson') + 0.05, pop(500, 900, 0.09), 0.3, 0.2); put(sfx, T('watson') + 0.2, sparkle(), 0.08, 0.2)
put(sfx, C['GOWALK'] - 0.1, pop(900, 300, 0.08), 0.2, 0.2)
footsteps(C['GOWALK'] + 0.2, C['AT_GATE'], 0.4, 0.2)
footsteps(C['Y_GO'] + 0.2, C['AT_GATE'] + 0.15, 0.36, 0.14, soft=True)
put(sfx, T('follow', 0.4), whoosh(1.6, 250, 2500, 0.55), 0.22)
footsteps(2.3, 6.6, 0.45, 0.06, soft=True)                                         # the mailman, down the street
# 2. he reads the mailman, the dog, you
put(sfx, T('mailman') + 0.2, pop(600, 1000, 0.07), 0.2, 0.3); put(sfx, T('mailman') + 0.45, pop(700, 1100, 0.07), 0.2, 0.4)
put(sfx, T('dog') + 0.3, bark(), 0.25, -0.3); put(sfx, T('dog') + 0.52, bark(), 0.16, -0.3)
put(sfx, T('youread') - 0.12, whoosh(0.35, 500, 5000, 0.4), 0.3)
put(sfx, T('youread') + 0.12, sting((79, 84, 72), 50), 0.2)
put(sfx, T('gym') + 0.4, pop(600, 1000, 0.07), 0.2, -0.3)
put(sfx, T('gym') + 0.9, buzzer(0.2), 0.1, -0.3)
put(sfx, T('gym', 0.75), pop(700, 1200, 0.07), 0.2, -0.2)
put(sfx, T('bag') - 0.3, rustle(0.4), 0.12)
for k in range(3): put(sfx, T('bag') + 0.3 + k * 0.22, sniff(0.18), 0.12)
put(sfx, T('bag', 0.4), sparkle(), 0.15, -0.2)
# 3. 221B: into the bubble, out in the kitchen; gold on the table
put(sfx, T('rent') + 0.05, pop(500, 900, 0.09), 0.3, 0.3)
put(sfx, C['P1'] - 0.9, whoosh(1.4, 250, 3000, 0.65), 0.3)
for i in range(6): put(sfx, C['COIN0'] + i * 0.17 + 0.3, clink(), 0.22, 0.2 - 0.08 * i)
put(sfx, C['COIN0'] + 0.35, sparkle(), 0.1)
put(sfx, T('worth') - 0.25, whoosh(0.3, 500, 4000, 0.4), 0.15)
put(sfx, T('worth') + 0.1, sparkle(), 0.15); [put(sfx, T('worth') + 0.1 + i * 0.15, pop(700 + 150 * i, 1200, 0.06), 0.18, -0.3 + 0.3 * i) for i in range(3)]
# 4. the time-lapse; 3 A.M.; the acid; eyes on the street
ticks(C['LAPSE0'], C['LAPSE1'], 3.0, 24.0, 0.07, 1800)
put(sfx, C['LAPSE0'], tape(C['LAPSE1'] - C['LAPSE0'], True), 0.08)
put(sfx, C['LAPSE0'] + 0.55, click(1500, 0.05), 0.3, -0.2)                             # the lamp comes on
crickets(C['LAPSE1'], C['P2'] - 0.2, 0.025)
ticks(C['LAPSE1'] + 0.2, C['P2'] - 0.3, 1.0, gain=0.04, f=1800)
bubbling(C['DRIP0'] - 0.4, T('eyes') - 0.3, 0.07)
put(sfx, C['DRIP0'] + 0.25, band(noise(T('eyes') + 1.2 - C['DRIP0']), 2500, 9000) * np.minimum(1, tt(T('eyes') + 1.2 - C['DRIP0']) / 0.2) * np.minimum(1, (T('eyes') + 1.2 - C['DRIP0'] - tt(T('eyes') + 1.2 - C['DRIP0'])) / 0.5), 0.05, 0.2)   # sizzle
put(sfx, T('acid') + 0.45, pop(500, 1100, 0.08), 0.25, -0.2)
put(sfx, T('eyes') + 0.6, sparkle(), 0.12, 0.3)
# 5. the street kids: into the bubble, out on the pavement on Friday; the riders; coins; the pizza
put(sfx, T('irregulars') + 0.05, pop(500, 900, 0.09), 0.3, -0.3)
put(sfx, C['P2'] - 0.9, whoosh(1.4, 250, 3000, 0.65), 0.3)
birds(C['P2'] + 0.2, C['P3'] - 0.4, 0.025)
for i in range(2):
    put(sfx, C['RIDE0'] + 0.3 * i, engine(1.5, 95, 70), 0.14, 0.6 - 0.5 * i)
    put(sfx, C['RIDE0'] + 1.5 + 0.3 * i, engine(C['P3'] - C['RIDE0'] - 1.8, 55, 52), 0.03, 0.6 - 0.5 * i)
put(sfx, C['COINFLIP'] - 0.05, whoosh(0.3, 1500, 7000, 0.3), 0.15)
put(sfx, C['COINFLIP'] + 0.05, clink(3800), 0.22, 0.3); put(sfx, C['COINFLIP'] + 0.55, clink(3300), 0.15, 0.5)
put(sfx, C['HAND_BOX'] - 0.2, whoosh(0.45, 300, 3000, 0.5), 0.25)
put(sfx, C['HAND_BOX'] + 0.25, thump(140, 0.12), 0.25)
put(sfx, C['OPEN_BOX'], mix_(rustle(0.3), pop(300, 500, 0.08) * 0.5), 0.2)
put(sfx, C['OPEN_BOX'] + 0.6, sting((81, 86, 74), 55), 0.18)
put(sfx, C['N_OPEN'], mix_(rustle(0.3), pop(300, 500, 0.08) * 0.5), 0.2, 0.5)
put(sfx, C['N_OPEN'] + 0.35, buzzer(0.3), 0.12, 0.5)
put(sfx, T('wifi', 0.6), stamp(), 0.25)
# 6. the Strand: into the bubble, out on the back step at golden hour; the page; it blows up
put(sfx, T('famous') + 0.15, pop(500, 900, 0.09), 0.3, 0.2)
put(sfx, C['P3'] - 0.9, whoosh(1.4, 250, 3000, 0.65), 0.3)
typing(C['P3'] + 0.2, T('page', 0.7), 0.06)
put(sfx, C['PRESS'], mix_(click(2000, 0.03), pop(600, 1000, 0.07)), 0.25)
put(sfx, C['BOOM'] - 0.3, whoosh(0.5, 400, 8000, 0.9), 0.25)
put(sfx, C['BOOM'], sparkle(), 0.2)
for i in range(16): put(sfx, C['BOOM'] + 0.08 * i + rng.uniform(0, 0.04), pop(rng.uniform(700, 1300), rng.uniform(1300, 2000), 0.05), 0.12, rng.uniform(-0.6, 0.6))
for i in range(6): put(sfx, C['BOOM'] + 0.3 + i * 0.25, mix_(beep(1568, 0.05), beep(2093, 0.07)), 0.05, 0.3)
put(sfx, T('comments') - 0.1, sparkle(), 0.12, -0.2)
for p in range(3):
    put(sfx, C['CARD0'] + p * 0.95, pop(500, 800, 0.07), 0.2, -0.2)
    put(sfx, C['CARD0'] + p * 0.95 + 0.45, mix_(pop(700, 1200, 0.07), bell(1760, 0.4, ((1, 1, 8), (2.0, 0.3, 12))) * 0.5), 0.2, 0.2)
for p in range(3): put(sfx, T('logoff') + p * 0.18 + 0.15, mix_(pop(900, 200, 0.12), band(noise(0.3), 1000, 6000) * env(0.3, 0.002, curve=8) * 0.5), 0.3, -0.3 + 0.3 * p)
# 7. night: up into the sky and down by candlelight
put(sfx, C['CRANE0'], whoosh(C['TELE'] - C['CRANE0'] + 0.6, 200, 2500, 0.55), 0.2)
crickets(C['TELE'] + 0.2, DUR + 0.2, 0.035)
footsteps(C['TELE'] + 0.2, C['FIND'], 0.45, 0.1, soft=True)
put(sfx, T('notcomm') - 0.1, whoosh(0.3, 1500, 7000, 0.4), 0.1)
for i in range(2): put(sfx, T('lost', 0.5) + i * 0.3, pop(600 + 200 * i, 1100, 0.07), 0.15, 0.2)
put(sfx, T('lost') + 0.1, pop(500, 900, 0.09), 0.25, 0.2)
put(sfx, C['SIT0'] + 0.4, rustle(0.5), 0.12)
typing(C['TYPE0'] + 0.2, C['SEAM'] - 0.4, 0.06, -0.1)
put(sfx, C['SEAM'] - 1.0, whoosh(1.6, 300, 6000, 0.6), 0.18)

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
