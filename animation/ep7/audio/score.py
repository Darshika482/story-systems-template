#!/usr/bin/env python3
"""Episode 7 (Don't Touch the Domino): music bed and sound effects, synthesised from scratch with numpy.

    python3 ep7/audio/score.py      ->  ep7/audio/bed.wav  (48 kHz stereo: music + effects, ducked under the narration)

The narration stays in narration.wav; ep7/encode.sh mixes the two.
Effects are placed from timeline.json (the words) and cues.json (the beat times film.js animates on:
node film/probe.cjs film=ep7 'JSON.stringify(F.cues)' > ep7/cues.json).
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


# ------------------------------------------------------------------ the score: the dominoes are the hi-hat; a pizzicato chase down the chain reaction
TM, BEAT = C['TM'], 0.44                     # the dominoes fall every 0.22 s: eighth notes at 136
GRID0 = C['TIP0']
PROG = [(41, 48, 40), (38, 45, 37), (34, 41, 33), (36, 43, 35)]        # F - Dm - Bb - C, with chromatic pickups
MOTIF = [
    [(0, 72), (0.5, 74), (1, 77), (2, 76), (3, 72)],
    [(0, 74), (1, 72), (1.5, 69), (2, 74), (3, 77)],
    [(0, 70), (0.5, 74), (1, 77), (2, 82), (3, 81)],
    [(0, 79), (1, 76), (1.5, 72), (2, 74), (3, 76)]]
QUIET = [(C['FACE_T'] - 0.04, C['FACE_T'] + 0.5), (C['FALL1'] - 0.05, C['FALL1'] + 0.4), (C['LADHIT'] - 0.05, C['LADHIT'] + 0.25)]

def section(t):
    if any(a <= t < b for a, b in QUIET): return None
    if t < C['MARB'] - 0.3: return 'calm'
    if t < C['MARB'] + 0.1: return None                  # the marble: a breath
    if t < TE('ball') + 0.15: return 'chase'
    if t < T('dog') - 0.1: return None                   # higher than the house
    if t < TE('left') + 0.3: return 'chase'
    if t < C['ASK_CUT'] + 0.3: return None               # Holmes had done the maths too
    if t < T('you') - 0.1: return 'mystery'
    if t < TE('you') + 0.4: return None                  # he was predicting you
    if t < TM - 0.1: return 'mystery'
    return None

for n in range(int((DUR - GRID0) / BEAT) + 1):
    tb = GRID0 + n * BEAT; sec = section(tb)
    if sec is None: continue
    bt, bar = n % 4, n // 4
    root, fifth, pick = PROG[bar % 4]
    on_motif = [(b - bt, m) for b, m in MOTIF[bar % 4] if int(b) == bt]
    if sec == 'calm':
        put(music, tb, pluck(mtof(root if bt % 2 == 0 else fifth), 0.35, 0.5), 0.5)
        if bt == 3: put(music, tb + BEAT / 2, pluck(mtof(pick), 0.25, 0.5), 0.35)
        if bt == 0: put(music, tb, kick(), 0.1)
        if bar >= 2:
            for b, m in on_motif: put(music, tb + b * BEAT, musicbox(mtof(m + 12), 1.0), 0.07, 0.3)
    elif sec == 'chase':
        put(music, tb, pluck(mtof(root), 0.22, 0.65), 0.7); put(music, tb + BEAT / 2, pluck(mtof(fifth if bt % 2 else root + 12), 0.2, 0.65), 0.55)
        put(music, tb, kick(0.18), 0.2); put(music, tb + BEAT / 2, snap_(), 0.09, 0.3)
        put(music, tb + BEAT / 4, shaker(0.04), 0.05, -0.5); put(music, tb + 3 * BEAT / 4, shaker(0.04), 0.05, 0.5)
        for b, m in on_motif: put(music, tb + b * BEAT, marimba(mtof(m), 0.4), 0.2, 0.35)
    elif sec == 'mystery':
        if bt == 0: put(music, tb, pluck(mtof(root), 0.9, 0.35), 0.45)
        if bt == 2: put(music, tb, pluck(mtof(fifth), 0.6, 0.35), 0.3)
        if bar % 2 == 0:
            for b, m in on_motif: put(music, tb + b * BEAT, musicbox(mtof(m + 12), 1.4), 0.06, 0.3)

# the hook: tiptoe pizzicato, then the warning
for k in range(6): put(music, 0.25 + k * BEAT, pluck(mtof([53, 60][k % 2]), 0.3, 0.35), 0.35)
put(music, 0.1, pad([mtof(41), mtof(48), mtof(57)], C['TOUCH'] + 0.2, 0.4, 0.4), 0.18)
# higher than the house: one held chord that climbs
h0 = TE('ball') + 0.1
put(music, h0, pad([mtof(53), mtof(60), mtof(65), mtof(69)], T('dog') - h0 + 0.2, 0.3, 0.3), 0.3)
# also: Holmes, unbothered. a single chord under it, then the drop
a0 = TE('left') + 0.25
put(music, a0, pad([mtof(46), mtof(53), mtof(57), mtof(62)], C['TENT_T'] - a0, 0.2, 0.1), 0.24)
# soaked: a slow chord bed under the envelope
m0 = C['ASK_CUT'] + 0.2
put(music, m0, pad([mtof(41), mtof(48), mtof(57), mtof(64)], T('you') - m0, 1.5, 0.3), 0.16)
# he was predicting you
put(music, T('you') - 0.05, pad([mtof(38), mtof(45), mtof(53), mtof(60), mtof(64)], TE('you') - T('you') + 1.0, 0.05, 0.8), 0.3)
put(music, TE('you') + 0.3, pad([mtof(41), mtof(48), mtof(57)], TM - TE('you'), 1.0, 0.6), 0.14)

# ------------------------------------------------------------------ more effects
def clack(f=None):
    f = f or rng.uniform(1300, 2100)
    return norm(mix_(wood(f), click(f * 1.6, 0.015) * 0.5, thump(rng.uniform(220, 300), 0.05) * 0.4))

def rolling(d, lo=600, hi=3500, rate=30):
    """wheels, a marble: rumbling noise with a little rattle"""
    t = tt(d); x = band(noise(d), lo, hi) * (0.7 + 0.3 * np.sin(2 * np.pi * rate * t)) + 0.4 * band(noise(d), 60, 300)
    return norm(x * np.minimum(1, np.minimum(t, d - t) / 0.06))

def thwack():
    return norm(mix_(wood(520), thump(130, 0.2) * 0.9, band(noise(0.08), 800, 6000) * env(0.08, 0.0005, curve=10) * 0.7))

def squeak(d=0.35, f0=900, f1=1500):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) * (1 + 0.04 * np.sin(2 * np.pi * 26 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.7

def spray(d, lo=1800, hi=9000):
    t = tt(d); return norm(band(noise(d), lo, hi) * (0.8 + 0.2 * np.sin(2 * np.pi * 7 * t))) * np.minimum(1, np.minimum(t, d - t) / 0.15)

def clang(f=420):
    return norm(mix_(bell(f, 1.2, ((1, 1, 4), (2.76, 0.6, 6), (5.4, 0.4, 9), (8.9, 0.2, 13))), thump(80, 0.25) * 0.6))

def rip(d=0.3):
    t = tt(d); x = band(noise(d), 1500, 9000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 55 * t)))
    return norm(x * np.minimum(1, np.minimum(t, d - t) / 0.01))

def scratch():
    d = 0.16; t = tt(d); x = band(noise(d), 2500, 8000) * (0.6 + 0.4 * np.sin(2 * np.pi * 40 * t))
    return norm(x * np.sin(np.pi * t / d))

def duckq():
    return norm(mix_(squeak(0.12, 1400, 2100), np.concatenate([np.zeros(int(0.16 * SR)), squeak(0.14, 1500, 2300)])))

def tick_at(t, i, g=0.16):
    put(sfx, t - 0.08, scratch(), 0.12, 0.2); put(sfx, t, bell(mtof(84 + [0, 2, 4, 7, 9, 12][i % 6]), 0.7), g, 0.2)

# 0. don't touch that domino
birds(0.2, C['MARB'], 0.022)
put(sfx, WT('hook', 'domino') + 0.1, pop(650, 1100, 0.08), 0.18, -0.2)
put(sfx, C['TOUCH'] - 0.02, click(2200, 0.03), 0.18)
for i, m in enumerate((79, 74)): put(sfx, C['TOUCH'] + 0.12 + i * 0.2, bell(mtof(m), 0.6), 0.1)          # uh-oh
# 1. forty-four dominoes
for i, td in enumerate(C['DOMT']): put(sfx, td, clack(), 0.16 * (0.85 + 0.15 * (i % 2)), np.sin(i * 0.37) * 0.5)
put(sfx, C['TIP0'] + 0.03, sparkle(), 0.04)
put(sfx, T('seal') + 1.0, rustle(0.4), 0.08, -0.4)                                                          # the envelope, sealed
put(sfx, WT('seal', 'down') + 0.2, mix_(poof(0.3), creak(0.3) * 0.4), 0.1, -0.4)                           # he sits
# 2. the marble
put(sfx, C['MARB'], clink(3400), 0.28)
put(sfx, C['MARB'] + 0.02, rolling(C['CATCH_T'] - C['MARB'], 1500, 5000, 45), 0.08)
footsteps(C['RUN0'], C['DIVE0'], 0.2, 0.14)
put(sfx, C['DIVE0'], whoosh(0.5, 300, 4000, 0.5), 0.22)
put(sfx, C['CATCH_T'], mix_(thump(95, 0.25), poof(0.3) * 0.5), 0.36); put(sfx, C['CATCH_T'] + 0.05, sparkle(), 0.12)
put(sfx, C['GETUP0'], rustle(0.5), 0.1)
# 3. the skateboard and the rake
put(sfx, C['STEP0'], thump(150, 0.1), 0.2)
put(sfx, C['STEP0'] + 0.05, rolling(C['RHIT'] - C['STEP0'], 400, 2500, 22), 0.16)
for k in range(3): put(sfx, C['ROLL0'] + 0.15 + k * 0.45, whoosh(0.35, 400, 3500, 0.5), 0.1, -0.4 + 0.4 * k)   # windmill
put(sfx, C['RHIT'], mix_(wood(800), thump(200, 0.08)), 0.3)
put(sfx, C['FLIP0'] - 0.05, whoosh(0.3, 500, 5000, 0.8), 0.22)
put(sfx, C['FACE_T'], thwack(), 0.55); put(sfx, C['FACE_T'] + 0.02, boing(200, 0.6), 0.2)
for i in range(4): put(sfx, C['FACE_T'] + 0.25 + i * 0.12, bell(mtof(91 - (i % 2) * 3), 0.3), 0.05, -0.5 + i * 0.3)   # stars
# 4. the hose, the sprinkler
put(sfx, C['FALL0'], whoosh(0.5, 200, 3000, 0.85), 0.2)
put(sfx, C['FALL1'], impact(0.6), 0.45); put(sfx, C['FALL1'] + 0.02, squeak(0.25, 700, 400), 0.12)
put(sfx, C['BULGE0'], squeak(C['BULGE1'] - C['BULGE0'], 300, 900), 0.16)
put(sfx, C['SPR_ON'], pop(500, 1200, 0.08), 0.24)
put(sfx, C['SPR_ON'], spray(C['RUNL1'] - C['SPR_ON'] + 1.0), 0.035, 0.3)
ticks(C['SPR_ON'] + 0.05, C['RUNL1'] + 0.5, 7, 7, gain=0.06, f=2900)
put(sfx, C['UP0'], rustle(0.5), 0.12)
# 5. the tap: the wrong way
footsteps(C['TRUN0'], C['TAP_AT'], 0.18, 0.15)
put(sfx, C['TAP_AT'], thump(120, 0.1), 0.18, 0.3)
put(sfx, C['TURN0'], creak(C['TURN1'] - C['TURN0']), 0.2, 0.3); put(sfx, C['TURN0'], squeak(C['TURN1'] - C['TURN0'], 1100, 1700), 0.06, 0.3)
put(sfx, C['BLAST'] - 0.05, whoosh(0.6, 500, 7000, 0.2), 0.3); put(sfx, C['BLAST'], spray(1.6, 900, 8000) * np.exp(-1.6 * tt(1.6)), 0.24)
put(sfx, C['BLAST'] + 0.05, pop(300, 900, 0.1), 0.2)
# 6. the ladder, the seesaw, the bowling ball
put(sfx, C['KNOCK'] - 0.05, creak(0.6), 0.22)
put(sfx, C['KNOCK'] + 0.1, whoosh(1.0, 200, 2500, 0.9), 0.16)
put(sfx, C['LADHIT'], clang(330), 0.45); put(sfx, C['LADHIT'], impact(0.8), 0.4)
for k in range(3): put(sfx, C['LADHIT'] + 0.06 + k * 0.08, wood(rng.uniform(600, 1000)), 0.14)
put(sfx, C['LAUNCH'], mix_(boing(110, 0.8), thump(70, 0.3)), 0.4); put(sfx, C['LAUNCH'], whoosh(0.8, 300, 6000, 0.2), 0.3)
put(sfx, C['LAUNCH'] + 0.05, slide(C['TA'] - C['LAUNCH'], True), 0.09)
put(sfx, C['TA'], bell(mtof(96), 1.0), 0.1); put(sfx, C['TA'], sparkle(), 0.06)                            # the apex
put(sfx, C['TA'] + 0.1, whistle(C['TENT_T'] - C['TA'] - 0.1, 2600, 420, 6), 0.2)                          # and down
# 7. the dog, the maths
put(sfx, C['DOGUP'], bark(), 0.18, -0.4); put(sfx, C['DOGUP'] + 0.2, bark(), 0.12, -0.4)
paws(C['DOGGO'], C['DOGIN'], 0.08, 0.1)
put(sfx, C['DOGIN'] + 0.05, mix_(thump(90, 0.14), click(1800, 0.03)), 0.22, -0.5)
for k in range(4): put(sfx, C['MATHS'] + 0.05 + k * 0.1, beep(1500 + 200 * (k % 2), 0.05), 0.05)
footsteps(C['RUNL0'], C['RUNL1'] + 0.4, 0.16, 0.16)
put(sfx, T('also') + 0.5, band(noise(0.3), 1500, 5000) * np.sin(np.pi * tt(0.3) / 0.3) ** 2, 0.05, -0.3)   # a sip
# 8. the tent, the pool
put(sfx, C['TENT_T'], mix_(boing(140, 0.7), thump(75, 0.3)), 0.55)
put(sfx, C['TENT_T'] + 0.02, whoosh(0.55, 300, 4000, 0.3), 0.2)
put(sfx, C['SPLASH'], splash_(), 0.7)
for k in range(9): put(sfx, C['SPLASH'] + 0.5 + k * rng.uniform(0.1, 0.3), drip(), 0.07, rng.uniform(-0.6, 0.6))
put(sfx, C['DUCK_T'], duckq(), 0.18)
# 9. the envelope
put(sfx, C['CUPDOWN'], clink(2400), 0.14, 0.2)
put(sfx, C['OPEN0'], rip(C['OPEN1'] - C['OPEN0'] + 0.05), 0.2)
put(sfx, C['OPEN1'] + 0.1, rustle(C['PULL1'] - C['OPEN1']), 0.14)
for i, tk in enumerate(C['TICKS']): tick_at(tk, i)
put(sfx, C['SHOWM'], sparkle(), 0.08)
put(sfx, T('you') - 0.02, sting((74, 77, 81), 38), 0.2)
put(sfx, C['FOLD0'], rustle(0.45), 0.16); put(sfx, C['FOLD0'] + 0.35, pop(500, 800, 0.07), 0.14)
tick_at(C['FOLD_TICK'], 5, 0.2)
put(sfx, WT('asked2', 'rematch') + 0.2, sting((72, 77, 84), 41), 0.12)
put(sfx, C['POINT0'] + 0.1, pop(700, 1200, 0.07), 0.14)
# 10. tomorrow, he'll say the same thing
put(sfx, C['REDO0'] + 0.55, clack(1600), 0.12)
put(sfx, TM - 0.35, whoosh(0.45, 400, 7000, 0.85), 0.24)
put(sfx, TM, sparkle(), 0.12); put(sfx, TM + 0.02, stamp(), 0.12)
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

