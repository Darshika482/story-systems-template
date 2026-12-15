#!/usr/bin/env python3
"""Episode 6 (The Piano): music bed and sound effects, synthesised from scratch with numpy.

    python3 ep6/audio/score.py      ->  ep6/audio/bed.wav  (48 kHz stereo: music + effects, ducked under the narration)

The narration stays in narration.wav; ep6/encode.sh mixes the two.
Effects are placed from timeline.json (the words) and cues.json (the beat times film.js animates on:
node film/probe.cjs film=ep6 'JSON.stringify(F.cues)' > ep6/cues.json).
The film loops, so the bed does too: whatever rings past the end is folded onto the start.
"""
import json, os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.dirname(HERE)
SR = 48000
rng = np.random.default_rng(31)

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

def WT(k, word, n=0):
    ws = [x for x in chunks[k]['words'] if ''.join(ch for ch in x['w'].lower() if ch.isalpha() or ch == "'") == word]
    return ws[n]['t']
SEAM = C['SEAM']
PLT = lambda i: C['PL0'] + i * C['PLDT']

# ------------------------------------------------------------------ the score: pizzicato mischief, a chase for the plates, a villain's drone
BEAT = 60 / 116
GRID0 = C['RW1'] + 0.2
PROG = [(38, 45, 37), (34, 41, 33), (43, 38, 42), (45, 40, 44)]       # Dm - Bb - Gm - A, with chromatic pickups
MOTIF = [
    [(0, 74), (0.5, 73), (1, 74), (2, 77), (3, 76)],
    [(0, 74), (0.5, 72), (1, 70), (2, 69), (3, 65)],
    [(0, 67), (0.5, 70), (1, 74), (2, 73), (2.5, 74), (3, 79)],
    [(0, 76), (1, 73), (1.5, 69), (2, 67), (3, 64)]]

def section(t):
    if t < C['SOCK_L'] - 0.25: return 'calm'
    if t < T('wool') - 0.1: return None                 # a sock. Nobody says anything
    if t < C['TOAST_L'] - 0.7: return 'sneak'
    if t < C['TOAST_L'] + 0.25: return None
    if t < C['CHAIR_L'] - 0.7: return 'sneak'
    if t < C['CHAIR_L'] + 0.3: return None
    if t < C['PL0'] - 0.2: return 'sneak'
    if t < C['FRIDGE_L'] - 0.8: return 'chase'
    if t < C['DOOR0']: return None                      # the fridge: nothing, then everything
    if t < T('up') - 0.1: return 'sneak'
    return None                                          # the roof has its own sound

for n in range(int((DUR - GRID0) / BEAT) + 1):
    tb = GRID0 + n * BEAT; sec = section(tb)
    if sec is None: continue
    bt, bar = n % 4, n // 4
    root, fifth, pick = PROG[bar % 4]
    on_motif = [(b - bt, m) for b, m in MOTIF[bar % 4] if int(b) == bt]
    if sec == 'calm':
        if bt in (0, 2): put(music, tb, pluck(mtof(root + 12 if bt == 0 else fifth + 12), 0.5, 0.4), 0.4)
        for b, m in on_motif: put(music, tb + b * BEAT, musicbox(mtof(m + 12)), 0.07, 0.3)
    elif sec == 'sneak':
        put(music, tb, pluck(mtof(root if bt % 2 == 0 else fifth), 0.3, 0.55), 0.6)
        if bt == 3: put(music, tb + BEAT / 2, pluck(mtof(pick), 0.25, 0.55), 0.45)
        put(music, tb + BEAT / 2, shaker(0.05), 0.05, -0.5)
        if bt == 0: put(music, tb, kick(), 0.14)
        if bt == 2: put(music, tb, snap_(), 0.08, 0.3)
        if (bar // 2) % 2 == 1 or tb > T('yours'):
            for b, m in on_motif: put(music, tb + b * BEAT, marimba(mtof(m)), 0.17, 0.35)
    elif sec == 'chase':
        put(music, tb, pluck(mtof(root), 0.22, 0.65), 0.7); put(music, tb + BEAT / 2, pluck(mtof(fifth if bt % 2 else root + 12), 0.2, 0.65), 0.55)
        put(music, tb, kick(0.18), 0.22); put(music, tb + BEAT / 2, snap_(), 0.1, 0.3)
        put(music, tb + BEAT / 4, shaker(0.04), 0.06, -0.5); put(music, tb + 3 * BEAT / 4, shaker(0.04), 0.06, 0.5)
        for b, m in on_motif: put(music, tb + b * BEAT, marimba(mtof(m + 12), 0.4), 0.2, 0.35)

# the frozen moment: one held chord, very still
put(music, SEAM, pad([mtof(50), mtof(57), mtof(64), mtof(65)], (DUR - SEAM) + C['RW0'] + 0.3, 0.05, 0.4), 0.3)
# the roof: a low drone and a slow heart
r0 = T('mor') - 0.2
put(music, r0, pad([mtof(26), mtof(38), mtof(41), mtof(45)], C['LAUNCH'] - r0 + 0.2, 0.3, 0.3), 0.34)
for k in range(int((T('last') - r0) / 0.72)): put(music, r0 + 0.3 + k * 0.72, kick(0.3), 0.3); put(music, r0 + 0.3 + k * 0.72 + 0.2, kick(0.25), 0.18)
for i, m in enumerate([62, 65, 68, 69]): put(music, WT('mor', 'your') + i * 0.52, bell(mtof(m - 12), 1.6), 0.1, -0.2)
# that's odd: three plucked questions
for i, m in enumerate([62, 65, 68]): put(music, T('odd') + 0.1 + i * 0.5, pluck(mtof(m), 0.6, 0.4), 0.5)
put(music, WT('odd', 'piano'), pluck(mtof(57), 0.9, 0.4), 0.55)
# which is how you got here: it rises to the freeze
s0 = TE('odd') + 0.3
put(music, s0, pad([mtof(50), mtof(53), mtof(57), mtof(62), mtof(68)], SEAM - s0, SEAM - s0 - 0.05, 0.05), 0.32)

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
def whistle(d, f0=2400, f1=500, vib=7):
    """The falling whistle: something is on its way down."""
    t = tt(d); f = f0 * (f1 / f0) ** ((t / d) ** 1.4) * (1 + 0.012 * np.sin(2 * np.pi * vib * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.2 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return x * (0.15 + 0.85 * (t / d) ** 1.5) * np.minimum(1, (d - t) / 0.01)

def smash():
    d = 0.5; t = tt(d)
    x = band(noise(d), 2500, 12000) * np.exp(-14 * t) * 1.2
    for k in range(6):
        c = clink(rng.uniform(1800, 5200)); o = int(rng.uniform(0, 0.16) * SR); x[o:o + len(c)] += c[:len(x) - o] * rng.uniform(0.3, 0.8)
    return norm(x)

def boing(f=160, d=0.6):
    t = tt(d); ff = f * (1 + 0.5 * np.exp(-5 * t) * np.sin(2 * np.pi * 9 * t))
    return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-5 * t) * np.minimum(1, t / 0.004)

def roll(d):
    """A snare roll that swells."""
    x = np.zeros(int(d * SR)); t0 = 0.0; k = 0
    while t0 < d - 0.06:
        h = band(noise(0.05), 900, 8000) * env(0.05, 0.001, curve=9) * (0.25 + 0.75 * (t0 / d) ** 1.5) * (1.0 if k % 2 else 0.8)
        o = int(t0 * SR); x[o:o + len(h)] += h; t0 += 0.052; k += 1
    return x

def impact(big=1.0):
    return norm(mix_(thump(70 - 22 * min(big, 1.4), 0.3 + 0.2 * big), band(noise(0.25), 150, 2500) * env(0.25, 0.001, curve=8) * 0.6, rumble(0.5 + 0.4 * big, 30, 200) * env(0.5 + 0.4 * big, 0.005, curve=4) * 0.8))

def drop(tl, lead, gain, f0=2400, f1=500, pan=0.0):
    put(sfx, tl - lead, whistle(lead, f0, f1), gain, pan)

# 0. the frozen moment (it starts at the seam, and folds round onto the start)
put(sfx, SEAM - 0.02, mix_(tape(0.22, False), click(1500, 0.05)), 0.3)
put(sfx, SEAM + 0.05, sting((74, 81, 86), 50), 0.14)
ticks(0.2, C['RW0'] - 0.1, 1.6, 1.6, gain=0.1, f=1900)
put(sfx, T('hook') + 0.08, pop(700, 1100, 0.08), 0.26, 0.3)
put(sfx, WT('hook', 'that') + 0.05, pop(500, 900, 0.09), 0.28, -0.3)
# 1. the rewind
d = C['RW1'] - C['RW0']
put(sfx, C['RW0'], tape(d, True), 0.2); put(sfx, C['RW0'], whoosh(d, 300, 5000, 0.5), 0.14)
for k in range(14): put(sfx, C['RW0'] + 0.08 + k * (d - 0.2) / 14, pop(400 + 90 * k, 700 + 120 * k, 0.045), 0.1, rng.uniform(-0.5, 0.5))
put(sfx, C['RW1'], click(2400, 0.04), 0.25); stamp_at(C['RW1'] + 0.05); put(sfx, C['RW1'] + 0.05, sparkle(), 0.1)
# 2. coffee, a sock
birds(C['RW1'] + 0.3, T('toaster'), 0.03)
put(sfx, T('intro', 0.78), band(noise(0.3), 1500, 5000) * np.sin(np.pi * tt(0.3) / 0.3) ** 2, 0.06, 0.2)          # a sip
put(sfx, C['SOCK_L'] - 0.6, whistle(0.6, 1500, 900, 5), 0.05, 0.2)
put(sfx, C['SOCK_L'], mix_(pop(520, 190, 0.11), drip(), band(noise(0.2), 800, 5000) * env(0.2, 0.002, curve=9) * 0.5), 0.36, 0.2)
put(sfx, C['SOCK_L'] + 0.35, pop(650, 1100, 0.08), 0.16, 0.3)
footsteps(C['TAKE0'], C['TAKE0'] + 0.4, 0.2, 0.1, soft=True)
put(sfx, C['TAKE'] - 0.02, squish(), 0.16)
put(sfx, C['TAKE'] + 0.4, sniff(0.25), 0.1); put(sfx, WT('wool', 'left'), wood(1200), 0.1, 0.2)
put(sfx, C['GIVE'], pop(380, 240, 0.09), 0.2, 0.2)
footsteps(C['GIVE'] + 0.3, C['GIVE'] + 0.85, 0.22, 0.08, soft=True)
# 3. a toaster
drop(C['TOAST_L'], 0.85, 0.22)
put(sfx, C['TOAST_L'], impact(0.5), 0.5); put(sfx, C['TOAST_L'], clink(900), 0.3); put(sfx, C['TOAST_L'] + 0.02, clink(1400), 0.2)
put(sfx, C['TOAST_L'] + 0.03, whoosh(0.4, 400, 4000, 0.3), 0.14, 0.4)                                                # the coffee, leaving
put(sfx, C['TOAST_L'] + 0.75, clink(2600), 0.16, 0.5)
put(sfx, C['POP'], mix_(bell(mtof(96), 1.0), boing(420, 0.3) * 0.6), 0.2)
paws(C['POP'] - 0.15, C['POP'] + 0.2, 0.09)
put(sfx, C['POP'] + 0.22, bark(), 0.26, -0.2)
put(sfx, C['BITE'], munch(), 0.2, -0.1); put(sfx, C['BITE'] + 0.05, sparkle(), 0.08)
put(sfx, C['POP'] + 0.82, thump(110, 0.12), 0.16, -0.2)
for k in range(3): put(sfx, C['BITE'] + 1.6 + k * 0.48, munch(), 0.08, -0.5)
# 4. an armchair
drop(C['CHAIR_L'], 0.9, 0.24, 2100, 420)
put(sfx, C['CHAIR_L'], impact(0.9), 0.6); put(sfx, C['CHAIR_L'] + 0.03, boing(120, 0.7), 0.22); put(sfx, C['CHAIR_L'] + 0.05, creak(0.5), 0.14)
put(sfx, C['SIT1'] - 0.08, mix_(poof(0.4), creak(0.35) * 0.5), 0.16)
put(sfx, T('conv') + 0.3, sting((74, 77, 81), 50), 0.12)
# 5. every plate you own
footsteps(C['PL0'] + 0.3, PLT(10), 0.2, 0.14)
catch_n = 0
for i in range(12):
    tl = PLT(i); pan = rng.uniform(-0.6, 0.6)
    put(sfx, tl - 0.4, whistle(0.4, 3000, 1500, 9), 0.07, pan)
    if i in C['CAUGHT']:
        put(sfx, tl, clink(1500 + 200 * catch_n), 0.26); put(sfx, tl + 0.01, thump(160, 0.08), 0.14)
        put(sfx, tl + 0.02, bell(mtof(79 + [0, 2, 4, 7][catch_n]), 0.8), 0.2); catch_n += 1
    else:
        put(sfx, tl, smash(), 0.34, pan)
put(sfx, PLT(10) + 0.3, sparkle(), 0.12)
# 6. the fridge
drop(C['FRIDGE_L'], 1.15, 0.3, 1900, 300)
put(sfx, C['FRIDGE_L'] - 0.6, pop(700, 1200, 0.07), 0.2)
put(sfx, C['LEAP0'], whoosh(0.4, 300, 4000, 0.4), 0.22)
put(sfx, C['FRIDGE_L'], impact(1.4), 0.95); put(sfx, C['FRIDGE_L'] + 0.02, smash(), 0.16)
for k in range(5): put(sfx, C['FRIDGE_L'] + 0.08 + k * 0.07, clink(rng.uniform(1200, 3000)), 0.12 * (1 - k / 6), rng.uniform(-0.3, 0.5))
put(sfx, C['FRIDGE_L'] + 0.12, thump(140, 0.15), 0.2, -0.3)                                                            # your knees
birds(C['FRIDGE_L'] + 0.8, T('up'), 0.022)
put(sfx, C['DOOR0'], creak(0.5), 0.22, 0.3); put(sfx, C['DOOR0'] + 0.1, sparkle(), 0.12, 0.3)
put(sfx, C['DOOR0'], hum(C['SHUT0'] + 0.4 - C['DOOR0'], 60), 0.05, 0.3)
paws(C['DOGF0'], C['DOGF1'], 0.09)
put(sfx, C['GRAB'], munch(), 0.2, 0.3); put(sfx, C['GRAB'] + 0.15, bark(), 0.14, 0.3)
paws(C['GRAB'] + 0.1, C['GRAB'] + 1.4, 0.07)
put(sfx, C['SHUT0'] + 0.42, mix_(thump(90, 0.14), click(1800, 0.03)), 0.2, 0.3)
# 7. two theories
put(sfx, T('theory') + 0.95, pop(500, 900, 0.09), 0.26, -0.2)
put(sfx, C['UP0'], rustle(0.5), 0.1)
put(sfx, T('yours', 0.3), sting((62, 65, 69), 45), 0.12)
put(sfx, C['SOCKUP1'], pop(380, 700, 0.08), 0.2)
for w_ in ('toaster', 'fridge'): put(sfx, WT('yours', w_) - 0.2, whoosh(0.32, 400, 5000, 0.5), 0.24)
put(sfx, WT('yours', 'toaster') + 0.1, clink(1000), 0.12); put(sfx, WT('yours', 'fridge') + 0.1, pop(700, 1200, 0.07), 0.16)
# 8. so you looked up
put(sfx, C['LOOKUP'], pop(650, 1100, 0.08), 0.18)
put(sfx, TE('up') + 0.05, whoosh(T('mor') - TE('up'), 200, 5000, 0.85), 0.3)
put(sfx, T('mor'), sting((50, 53, 56), 26), 0.34)
put(sfx, T('mor'), whir(C['LAUNCH'] - T('mor'), 170), 0.05, -0.2)
for k in range(2): put(sfx, WT('mor', 'your') + 0.5 + k * 0.14, beep(1700 - 500 * k, 0.07), 0.06, -0.2)
put(sfx, WT('mor', 'on') - 0.15, whoosh(0.5, 300, 4000, 0.5), 0.18)
put(sfx, WT('mor', 'with') - 0.1, whoosh(0.5, 300, 4000, 0.5), 0.16); put(sfx, WT('mor', 'catapult') + 0.1, creak(0.5), 0.2, 0.2)
# 9. one last thing
put(sfx, C['LOAD'], mix_(thump(60, 0.4), poof(0.5)), 0.4)
for m, dly in ((36, 0), (43, 0.01), (48, 0.02), (51, 0.03), (56, 0.04), (61, 0.05)): put(sfx, C['LOAD'] + 0.05 + dly, bell(mtof(m), 2.2, ((1, 1, 1.2), (2.0, 0.5, 2), (3.0, 0.25, 3), (4.0, 0.12, 4))), 0.12)      # every string in it
put(sfx, C['LOAD'] + 0.1, creak(0.7), 0.2, 0.2)
r1 = T('last') + 0.45
put(sfx, r1, roll(C['LAUNCH'] - r1), 0.3)
put(sfx, C['LAUNCH'] - 0.25, beep(1900, 0.06), 0.07, -0.2)
put(sfx, C['LAUNCH'], mix_(boing(90, 0.9), wood(500), thump(70, 0.3)), 0.6); put(sfx, C['LAUNCH'], whoosh(0.9, 300, 6000, 0.25), 0.34)
put(sfx, C['LAUNCH'] + 0.1, slide(1.1, True), 0.12)
for i in range(18): put(sfx, C['LAUNCH'] + 0.12 + i * 0.045, bell(mtof(48 + i * 2 + (i % 3)), 0.7), 0.08 * (1 - i / 22), -0.3 + i * 0.03)   # a glissando, leaving
put(sfx, C['LAUNCH'] + 1.25, sparkle(), 0.12)
for k in range(3): put(sfx, C['LAUNCH'] + 0.6 + k * 0.13, beep(1300 + 250 * k, 0.06), 0.05, -0.3)                      # Moriarty is pleased
# 10. that's odd
put(sfx, T('odd') - 0.45, whoosh(0.6, 250, 3500, 0.6), 0.2)
birds(T('odd') - 0.1, TE('odd') + 0.4, 0.03)
put(sfx, T('odd') + 0.2, pop(650, 1100, 0.08), 0.16, -0.3)
put(sfx, WT('odd', 'piano') + 0.45, pop(500, 300, 0.1), 0.14)
# 11. which is how you got here: the long way down
w0 = TE('odd') + 0.25
put(sfx, w0, whistle(SEAM - w0, 2600, 380, 6), 0.34)
put(sfx, SEAM - 0.75, whoosh(0.75, 200, 3000, 0.95), 0.25)
put(sfx, T('loop') + 0.1, pop(700, 1200, 0.07), 0.2)
for i in range(6): put(sfx, SEAM - 0.5 + i * 0.07, bell(mtof(84 - i * 5), 0.5), 0.05)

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

