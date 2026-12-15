#!/usr/bin/env python3
"""Episode 5 (Moriarty Escapes): music bed and sound effects, synthesised from scratch with numpy.

    python3 ep5/audio/score.py      ->  ep5/audio/bed.wav  (48 kHz stereo: music + effects, ducked under the narration)

The narration stays in narration.wav; ep5/encode.sh mixes the two.
Effects are placed from timeline.json (the words) and cues.json (the beat times film.js animates on:
node film/probe.cjs film=ep5 'JSON.stringify(F.cues)' > ep5/cues.json).
The film loops, so the bed does too: whatever rings past the end is folded onto the start.
"""
import json, os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.dirname(HERE)
SR = 48000
rng = np.random.default_rng(23)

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

# ------------------------------------------------------------------ the score: the sneaky pizzicato mystery again, and a chase
BEAT = 60 / 108
GRID0 = 0.35
PROG = [(38, 45, 37), (34, 41, 33), (43, 38, 42), (45, 40, 44)]       # Dm - Bb - Gm - A, with chromatic pickups
MOTIF = [
    [(0, 74), (0.5, 73), (1, 74), (2, 77), (3, 76)],
    [(0, 74), (0.5, 72), (1, 70), (2, 69), (3, 65)],
    [(0, 67), (0.5, 70), (1, 74), (2, 73), (2.5, 74), (3, 79)],
    [(0, 76), (1, 73), (1.5, 69), (2, 67), (3, 64)]]

def section(t):
    if t < 0.35: return None
    if t < C['C1'] - 0.4: return 'sneak'
    if t < C['C1'] + 0.3: return None
    if t < T('nobark') - 0.15: return 'sneak'
    if t < T('silver') - 0.1: return None               # the dog didn't bark: everything stops
    if t < T('never') - 0.3: return 'sneak'
    if t < T('suspect') - 0.2: return 'night'           # licked: soft
    if t < C['SIT1'] - 0.1: return 'sneak'
    if t < C['HIN0']: return 'lamp'                     # a very long time
    if t < T('bed') + 0.5: return 'sneak'
    if t < C['FB0'] - 0.2: return 'night'               # fast asleep
    if t < C['V_RUN0'] - 0.1: return None               # the flashback has its own sound; then a beat of silence
    if t < C['LEAP0'] - 0.1: return 'chase'
    if t < C['BACK'] + 0.2: return None                 # the pond: a pad
    if t < C['SEAM'] - 1.1: return 'sneak'
    return None

for n in range(int((DUR - GRID0) / BEAT) + 1):
    tb = GRID0 + n * BEAT; sec = section(tb)
    if sec is None: continue
    bt, bar = n % 4, n // 4
    root, fifth, pick = PROG[bar % 4]
    on_motif = [(b - bt, m) for b, m in MOTIF[bar % 4] if int(b) == bt]
    if sec == 'sneak':
        put(music, tb, pluck(mtof(root if bt % 2 == 0 else fifth), 0.3, 0.55), 0.6)            # pizzicato, on the beat
        if bt == 3: put(music, tb + BEAT / 2, pluck(mtof(pick), 0.25, 0.55), 0.45)            # the creeping pickup
        put(music, tb + BEAT / 2, shaker(0.05), 0.05, -0.5)
        if bt == 0: put(music, tb, kick(), 0.14)
        if bt == 2: put(music, tb, snap_(), 0.08, 0.3)
        if (bar // 2) % 2 == 1:
            for b, m in on_motif: put(music, tb + b * BEAT, marimba(mtof(m)), 0.17, 0.35)
    elif sec == 'night':
        if bt in (0, 2): put(music, tb, pluck(mtof(root if bt == 0 else fifth), 0.5, 0.4), 0.4)
        if bt == 3: put(music, tb + BEAT / 2, pluck(mtof(pick), 0.3, 0.4), 0.25)
        for b, m in on_motif: put(music, tb + b * BEAT, musicbox(mtof(m + 12)), 0.06, 0.4)
    elif sec == 'lamp':
        if bt == 0: put(music, tb, pluck(mtof(root), 0.9, 0.4), 0.35)
        for b, m in on_motif: put(music, tb + b * BEAT, musicbox(mtof(m + 12)), 0.08, 0.3)
    elif sec == 'chase':
        # double time: eighths in the bass, a kick on every beat, the motif an octave up
        put(music, tb, pluck(mtof(root), 0.22, 0.65), 0.7); put(music, tb + BEAT / 2, pluck(mtof(fifth if bt % 2 else root + 12), 0.2, 0.65), 0.55)
        put(music, tb, kick(0.18), 0.2); put(music, tb + BEAT / 2, snap_(), 0.1, 0.3)
        put(music, tb + BEAT / 4, shaker(0.04), 0.06, -0.5); put(music, tb + 3 * BEAT / 4, shaker(0.04), 0.06, 0.5)
        for b, m in on_motif: put(music, tb + b * BEAT, marimba(mtof(m + 12), 0.4), 0.2, 0.35)

# the dog didn't bark: one low held note
put(music, T('nobark') - 0.1, pad([mtof(38), mtof(44)], T('silver') - T('nobark') + 0.5, 0.2, 0.4), 0.2)
# the flashback: a dreamy pad, a little music box
put(music, C['FB0'], pad([mtof(50), mtof(53), mtof(57), mtof(60)], C['FB1'] - C['FB0'] + 0.4, 0.5, 0.4), 0.2)
for i, m in enumerate([81, 77, 74, 72, 74, 77, 76, 74]): put(music, C['FB0'] + 0.4 + i * 0.44, musicbox(mtof(m + 12), 1.2), 0.06, -0.2)
# the pond: the world thought he was dead (a minor pad, a slow bell), then the bookseller's little waltz
p0 = C['LEAP1'] + 0.5
put(music, p0, pad([mtof(38), mtof(45), mtof(50), mtof(53)], C['BACK'] - p0 + 0.5, 0.8, 0.8), 0.24)
for i, m in enumerate([62, 65, 69, 65, 62, 60, 62, 65, 69, 74]): put(music, T('years') + i * 0.4, musicbox(mtof(m + 12), 1.2), 0.07, 0.2)
# into the mugshot: a bright chord, rising
s0 = C['SEAM'] - 1.3
put(music, s0, pad([mtof(50), mtof(57), mtof(62), mtof(65)], DUR + 1.2 - s0, 0.8, 1.0), 0.2)
for m, g in ((74, 0.12), (77, 0.1), (81, 0.09), (86, 0.07)): put(music, C['SEAM'] - 0.15, musicbox(mtof(m), 2.4), g)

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

def poof(d=0.7):
    x = band(noise(d), 200, 2500); t = tt(d)
    return norm(mix_(x * np.minimum(1, t / 0.01) * np.exp(-4 * t), thump(65, 0.3) * 0.8))

def whir(d, f=190):
    """the robot vacuum: a motor whine over brushy noise"""
    t = tt(d); fv = f * (1 + 0.02 * np.sin(2 * np.pi * 3 * t)); ph = 2 * np.pi * np.cumsum(fv) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 6)) * 0.5 + band(noise(d), 1500, 6000) * 0.35
    return band(x, 120, 7000) * np.minimum(1, np.minimum(t, d - t) / 0.12) / 2

def creak(d=0.5):
    t = tt(d); f = 160 * (1 + 0.4 * t / d) * (1 + 0.08 * np.sign(np.sin(2 * np.pi * 31 * t)))
    return norm(band(np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * noise(d), 100, 3000) * np.sin(np.pi * t / d))

def nail():
    return norm(mix_(thump(180, 0.08), click(2600, 0.03) * 0.8, band(noise(0.04), 3000, 9000) * env(0.04, 0.0005, curve=10) * 0.5))

def wood(f=900):
    return norm(mix_(bell(f, 0.15, ((1, 1, 30), (2.3, 0.4, 40))), click(f * 2, 0.02) * 0.3))

def munch():
    return norm(mix_(band(noise(0.18), 300, 2500) * env(0.18, 0.003, curve=6), pop(400, 180, 0.12) * 0.7))

def yawn():
    d = 0.9; t = tt(d); f = 520 * (0.5) ** (t / d) * (1 + 0.03 * np.sin(2 * np.pi * 6 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * band(noise(d), 800, 3000)
    return norm(x * np.sin(np.pi * t / d) ** 1.3)

def slide(d=0.45, up=True):
    t = tt(d); f = (500 if up else 1500) * (3.0 if up else 0.33) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, np.minimum(t, d - t) / 0.02) * 0.7

def splash_():
    d = 1.4; t = tt(d)
    x = band(noise(d), 250, 7000) * (np.minimum(1, t / 0.01) * np.exp(-3.2 * t)) + 0.6 * band(noise(d), 2500, 10000) * np.exp(-6 * np.abs(t - 0.25))
    th = thump(55, 0.45); x[:len(th)] += th * 1.2
    return norm(x)

def lick():
    d = 0.13; t = tt(d); f = 500 * (2.2) ** (t / d)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + band(noise(d), 1500, 5000) * 0.5) * np.sin(np.pi * t / d)

def drip():
    f0 = rng.uniform(900, 1500); return pop(f0, f0 * 2.0, 0.05)

def snore(d=1.1):
    t = tt(d); x = band(noise(d), 150, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t)); return norm(x * np.sin(np.pi * t / d) ** 2)

def shutter():
    return norm(mix_(click(2400, 0.025), np.concatenate([np.zeros(int(0.06 * SR)), click(1700, 0.03)]), band(noise(0.09), 2000, 9000) * env(0.09, 0.001, curve=8) * 0.4))

def paws(t0, t1, gain=0.1, step=0.11):
    for k, t in enumerate(np.arange(t0, t1, step)): put(sfx, t, click(rng.uniform(1300, 1900), 0.015), gain * rng.uniform(0.6, 1), rng.uniform(-0.3, 0.3))

def stamp_at(t, g=0.2): put(sfx, t, stamp(), g)

# 0. the mugshot; the hook; in through the back door
put(sfx, 0.05, shutter(), 0.28)
birds(0.4, 3.4, 0.025)
put(sfx, 0.4, whoosh(0.9, 200, 2500, 0.4), 0.1)
put(sfx, T('hook', 0.92), sting((74, 81, 86), 50), 0.2)
put(sfx, 2.6, whoosh(1.6, 250, 3500, 0.6), 0.22)
# 1. last week: the basket; this morning: nothing under it
stamp_at(T('jail') - 0.1)
put(sfx, T('jail') + 0.2, whir(TE('jail') - T('jail') - 0.2, 150), 0.035, -0.2)             # sulking, under the basket
for k in range(3): put(sfx, T('jail', 0.6) + k * 0.16, band(noise(0.05), 600, 3000) * env(0.05, 0.001, curve=9), 0.14, -0.2)   # dusting his hands
put(sfx, C['C1'] - 0.25, tape(0.5, True), 0.12); put(sfx, C['C1'], sparkle(), 0.1)
stamp_at(C['C1'] + 0.12)
put(sfx, C['LIFTB0'], rustle(0.5), 0.16)
put(sfx, C['LIFTB1'] + 0.1, pop(600, 1000, 0.08), 0.18, 0.2)
put(sfx, T('gone') + 0.2, mix_(thump(60, 0.35), band(noise(0.1), 200, 2000) * env(0.1, 0.001, curve=10)), 0.22)
put(sfx, T('gone', 0.55), sting((70, 74, 77), 45), 0.18)
put(sfx, T('thrilled') - 0.3, whoosh(0.6, 300, 3500, 0.5), 0.18)
put(sfx, T('thrilled') + 0.1, mix_(pop(500, 900, 0.09), sparkle() * 0.5), 0.22, 0.2)
put(sfx, T('thrilled') + 0.35, pop(650, 1100, 0.08), 0.16, -0.2)
# 2. the trail; and the dog didn't bark
footsteps(C['TR0'] + 0.1, C['TR1'], 0.3, 0.14)
footsteps(C['TR1'] + 0.2, C['TR2'], 0.42, 0.07, soft=True)
for dt in (0.4, 1.3): put(sfx, C['TR1'] + dt, sniff(0.25), 0.1)
put(sfx, T('trail', 0.3), sparkle(), 0.08)
put(sfx, T('nobark') - 0.05, yawn(), 0.16, -0.2)
put(sfx, T('nobark') + 0.2, sting((62, 68, 74), 40), 0.2)
put(sfx, T('silver') + 0.05, pop(500, 900, 0.09), 0.28)
for dt in (0.3, 0.52): put(sfx, T('knew') + dt, wood(1100), 0.16, 0.2)                        # a finger on his temple
paws(C['DOGOUT0'], C['DOGOUT1'], 0.07)
put(sfx, TE('knew') - 0.2, whoosh(0.9, 250, 3000, 0.5), 0.18)
# 3. the mailman, the neighbour; never Holmes
birds(T('mail') - 0.3, T('never'), 0.018)
for tb in (C['BARK1'], C['BARK1'] + 0.43, C['BARK2'], C['BARK2'] + 0.43): put(sfx, tb, bark(), 0.3, -0.1)
put(sfx, C['BARK1'] + 0.1, pop(700, 1200, 0.07), 0.2, 0.2); put(sfx, C['BARK1'] + 0.3, rustle(0.35), 0.14, 0.2)
put(sfx, C['BARK2'] + 0.12, slide(0.2, False), 0.1, 0.3)
paws(C['DOGLICK1'] - 0.5, C['DOGLICK1'], 0.06)
for k in range(4): put(sfx, C['DOGLICK1'] + 0.08 + k * 0.28, lick(), 0.16, -0.1)
put(sfx, T('never') + 0.3, mix_(pop(500, 900, 0.09), sparkle() * 0.5), 0.18, 0.2)
# 4. the suspect board; a very long time
put(sfx, T('suspect') - 0.3, whoosh(1.0, 250, 3000, 0.5), 0.2)
birds(T('suspect'), C['HIN0'] + 0.6, 0.022)
footsteps(C['HOUT0'] + 0.1, C['HOUT1'], 0.3, 0.1)
put(sfx, C['PIN_H'], nail(), 0.26, 0.1); put(sfx, C['PIN_H'] + 0.12, sting((77, 81, 86), 55), 0.14)
stamp_at(T('long') + 0.35)
ticks(T('long') + 0.1, TE('long') + 0.1, 3.0, 16.0, gain=0.07, f=2100)
put(sfx, C['HIN0'], whoosh(1.7, 220, 3000, 0.6), 0.22)
# 5. the dog's bed; fast asleep; agents
put(sfx, T('bed', 0.75), sting((62, 69, 74), 45), 0.18)
for k in range(2): put(sfx, T('asleep') + 0.15 + k * 1.15, snore(1.0), 0.09, -0.2)
for k in range(3): put(sfx, T('asleep') + 0.5 + k * 0.7, beep(1500, 0.05), 0.03, 0.2)
put(sfx, T('asleep', 0.5), pop(700, 1200, 0.07), 0.18, 0.2)
put(sfx, T('agents') + 0.05, pop(500, 900, 0.09), 0.28, -0.2)
put(sfx, T('agents', 0.62), sting((74, 77, 80), 40), 0.16)
# 6. every night: crumbs, and the vacuum eats the evidence
for c in ('FB0', 'FB1'): put(sfx, C[c] - 0.25, tape(0.5, c == 'FB0'), 0.12); put(sfx, C[c], sparkle(), 0.1)
stamp_at(C['FB0'] + 0.12, 0.16)
crickets(C['FB0'] + 0.3, C['FB1'], 0.02)
for k in range(3): put(sfx, T('crumbs') - 0.05 + k * 0.42, munch(), 0.14, -0.2)
for i in range(14): put(sfx, T('crumbs') + 0.43 + i * 0.09, click(rng.uniform(2600, 3600), 0.012), 0.06, rng.uniform(-0.2, 0.3))
put(sfx, C['VFB0'], whir(C['FB1'] - C['VFB0'], 210), 0.12, 0.1)
for k in range(4): put(sfx, C['VFB0'] + 0.35 + k * 0.17, pop(900, 400, 0.05), 0.14, 0.1)        # crumbs, going
put(sfx, C['VFB1'] + 0.35, mix_(beep(1300, 0.07), np.concatenate([np.zeros(int(0.1 * SR)), beep(1750, 0.09)])), 0.07, 0.1)   # a happy little chirp
# 7. partners; the run
put(sfx, T('partners') - 0.05, sting((62, 65, 68), 38), 0.24)
put(sfx, C['V_RUN0'] - 0.1, slide(0.25, True), 0.1)
put(sfx, C['V_RUN0'], whir(C['V_RUN1'] - C['V_RUN0'] + 0.05, 280), 0.13)
put(sfx, C['V_RUN0'] + 0.05, whoosh(0.5, 400, 5000, 0.3), 0.2)
footsteps(C['H_RUN0'] + 0.1, C['LEAP0'], 0.25, 0.16)
put(sfx, C['V_RUN0'] + 2.0, whoosh(0.9, 250, 3500, 0.5), 0.16)
birds(C['V_RUN0'] + 2.4, C['LEAP0'], 0.02)
put(sfx, T('falls') + 0.05, pop(500, 900, 0.09), 0.26)
put(sfx, T('falls') + 0.2, rumble(TE('falls') - T('falls'), 60, 900), 0.09)                   # Reichenbach, far away
# 8. edges; Holmes doesn't
put(sfx, C['V_RUN1'] - 0.3, tape(0.32, False), 0.1)                                           # the brakes
put(sfx, C['V_RUN1'], thump(120, 0.12), 0.25)
for k in range(2): put(sfx, C['V_RUN1'] + 0.25 + k * 0.2, beep(1900, 0.07), 0.07, 0.1)         # cliff sensor
put(sfx, C['V_RUN1'] + 0.1, buzzer(0.18), 0.06)
put(sfx, C['LEAP0'] - 0.05, slide(0.5, True), 0.12)
put(sfx, C['LEAP0'], whoosh(0.5, 300, 4000, 0.6), 0.2)
put(sfx, C['LEAP1'] - 0.02, splash_(), 0.5)
bubbling(C['LEAP1'] + 0.3, T('dead') + 1.2, 0.07, -0.1)
put(sfx, C['LEAP1'] + 0.35, pop(600, 1000, 0.08), 0.16, 0.4)                                  # YOU
# 9. the pond: dead, three years, the bookseller, Watson
birds(C['LEAP1'] + 1.0, C['BACK'], 0.012)
put(sfx, T('dead') + 0.15, bell(mtof(50), 2.5, ((1, 1, 1.4), (2.0, 0.4, 2.2), (2.76, 0.25, 3.0), (5.4, 0.1, 5))), 0.14)
bubbling(T('dead') + 1.2, C['BACK'] - 0.4, 0.025, -0.1)
put(sfx, T('years') - 0.05, pop(500, 900, 0.09), 0.26)
put(sfx, T('years') + 1.55, sparkle(), 0.1)                                                   # the disguise comes off
put(sfx, T('fainted') - 0.1, slide(0.3, False), 0.1); put(sfx, T('fainted') + 0.28, thump(70, 0.3), 0.3)
# 10. three minutes later: the bathrobe; the dog barks
put(sfx, C['BACK'] - 0.2, whoosh(0.9, 250, 3000, 0.5), 0.2)
stamp_at(C['BACK'] + 0.1)
t = C['BACK'] + 0.3
while t < T('file'): put(sfx, t, drip(), 0.07, rng.uniform(-0.3, 0.1)); t += rng.uniform(0.22, 0.45)
put(sfx, T('yours', 0.72), sting((72, 76, 79), 50), 0.16)
for tb in (C['JUMP'], C['JUMP'] + 0.43, C['JUMP'] + 0.85, C['JUMP'] + 1.28): put(sfx, tb, bark(), 0.3, 0.1)
put(sfx, C['JUMP'] + 0.05, slide(0.18, True), 0.1, -0.3)
put(sfx, C['JUMP'] + 0.5, thump(90, 0.15), 0.18, -0.3)
# 11. the board: two mugshots; into the mugshot
footsteps(C['BACK'] + 3.7, C['UNPIN'] - 0.3, 0.3, 0.08, soft=True)
put(sfx, C['UNPIN'] - 0.4, whoosh(0.8, 250, 3000, 0.5), 0.14)
put(sfx, C['UNPIN'], rustle(0.3), 0.16, 0.2)
put(sfx, C['PIN_D'] - 0.1, bark(), 0.12, -0.5)
put(sfx, C['PIN_D'], nail(), 0.26, 0.1)
put(sfx, C['PIN_D'] + 0.1, mix_(pop(700, 1200, 0.07), sparkle() * 0.6), 0.2)
put(sfx, C['SEAM'] - 1.0, whoosh(1.3, 300, 6000, 0.7), 0.18)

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
