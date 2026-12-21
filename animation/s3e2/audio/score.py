#!/usr/bin/env python3
"""Holmes vs. The Machine, round 2 (Watch the Coin): music bed and sound effects, synthesised with numpy.

    python3 s3e2/audio/score.py      ->  s3e2/audio/bed.wav  (48 kHz stereo: music + effects, ducked under the voices)

The voices stay in narration.wav; s3e2/encode.sh mixes the two. Effects are placed from timeline.json and cues.json
(node film/probe.cjs film=s3e2 'JSON.stringify(F.cues)' > s3e2/cues.json). A music hall: a jaunty piano, a drum roll,
an audience that claps and gasps. No insects, no hiss.
"""
import json, os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.dirname(HERE)
SR = 48000
rng = np.random.default_rng(77)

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


# ------------------------------------------------------------------ case 01 effects
def cicadas(t0, t1, gain, pan=0.0):
    """the heat itself: a pulsing high buzz that swells and fades in waves"""
    d = t1 - t0; t = tt(d)
    x = band(noise(d), 4200, 7500) * (0.55 + 0.45 * np.sin(2 * np.pi * 42 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.31 * t + 1.0) ** 2)
    put(sfx, t0, norm(x) * np.minimum(1, np.minimum(t, d - t) / 0.6), gain, pan)

def tock(f=1100):
    return norm(mix_(wood(f), click(f * 1.8, 0.012) * 0.4))

def chain(t0, n=5, gain=0.16, pan=0.2):
    for k in range(n): put(sfx, t0 + k * rng.uniform(0.05, 0.11), clink(rng.uniform(2200, 3600)), gain * rng.uniform(0.5, 1), pan)

# ------------------------------------------------------------------ case 03 effects: snow, a fire, a lodge
def wind(t0, t1, gain, lo=120, hi=900, pan=0.0, fade=0.6):
    """wind as a low moan, not a hiss: band-limited and slowly swelling"""
    d = t1 - t0; t = tt(d)
    x = band(noise(d), lo, hi) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.17 * t + 1.3) ** 2) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.41 * t))
    put(sfx, t0, norm(x) * np.minimum(1, np.minimum(t, d - t) / fade), gain, pan)

def crunch(d=0.16):
    """a boot in fresh snow: a short grainy squeak-crush"""
    t = tt(d); x = band(noise(d), 700, 4200)
    g = np.interp(t, np.linspace(0, d, 16), np.abs(rng.standard_normal(16)))
    return norm(mix_(x * g * np.sin(np.pi * t / d) ** 0.6, thump(rng.uniform(90, 120), 0.08) * 0.35))

def crunches(t0, t1, step=0.5, gain=0.16):
    for k, t in enumerate(np.arange(t0, t1, step)): put(sfx, t, crunch(), gain * rng.uniform(0.8, 1), -0.15 if k % 2 else 0.15)

def crackle(t0, t1, gain=0.05, pan=-0.2):
    """a fire: a soft low roar and sparse pops"""
    d = t1 - t0; t = tt(d)
    put(sfx, t0, norm(band(noise(d), 60, 400)) * np.minimum(1, np.minimum(t, d - t) / 0.3), gain * 0.5, pan)
    tp = t0
    while tp < t1 - 0.05:
        put(sfx, tp, click(rng.uniform(1200, 2600), 0.015), gain * rng.uniform(0.3, 1.0), pan + rng.uniform(-0.2, 0.2))
        tp += rng.uniform(0.08, 0.5)

def drips(t0, t1, gain=0.06, every=0.9, pan=0.1):
    for tb in np.arange(t0 + 0.3, t1 - 0.1, every): put(sfx, tb + rng.uniform(-0.1, 0.1), drip(), gain, pan)

def smash():
    out = np.zeros(int(0.8 * SR))
    for k in range(7):
        y = clink(rng.uniform(2400, 5200)); s = int(rng.uniform(0, 0.12) * SR); out[s:s + len(y)] += y[:len(out) - s] * rng.uniform(0.4, 1)
    b = band(noise(0.25), 1500, 8000) * env(0.25, 0.001, curve=8); out[:len(b)] += b * 0.8
    th = thump(150, 0.1); out[:len(th)] += th * 0.6
    return norm(out)

def latch(): return norm(mix_(click(2200, 0.03), np.concatenate([np.zeros(int(0.05 * SR)), click(1600, 0.04) * 0.8])))


# ------------------------------------------------------------------ case 05 effects: a sleeper train at night
def clack(gain=1.0):
    """one wheel over a rail joint: a dull wooden-metal knock"""
    return norm(mix_(thump(rng.uniform(95, 115), 0.09), band(noise(0.05), 400, 2200) * env(0.05, 0.001, curve=10) * 0.5)) * gain

def rails(t0, t1, gain, period=1.05):
    """clickety-clack: two knocks, a pause, two knocks, under a low rolling rumble"""
    d = t1 - t0
    if d <= 0: return
    t = tt(d); put(sfx, t0, norm(band(noise(d), 40, 260)) * np.minimum(1, np.minimum(t, d - t) / 0.3), gain * 0.45, 0.0)
    tb = t0 + 0.1
    while tb < t1 - 0.2:
        put(sfx, tb, clack(), gain, -0.2); put(sfx, tb + 0.16, clack(), gain * 0.85, 0.2)
        tb += period

def roar(d):
    """inside the tunnel: the wheels' noise boxed in, low and thick"""
    t = tt(d); x = band(noise(d), 60, 900) * (0.75 + 0.25 * np.sin(2 * np.pi * 7.5 * t))
    return norm(x * np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.4))

def train_whistle(d=1.1):
    t = tt(d); f = 520 * (1 + 0.01 * np.sin(2 * np.pi * 5 * t))
    x = sum(np.sin(2 * np.pi * np.cumsum(f * r) / SR) * a for r, a in ((1, 1), (1.26, 0.7), (1.5, 0.5), (2, 0.2)))
    return norm(band(x, 300, 3000) * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.25))

def lamp_clunk(): return norm(mix_(thump(70, 0.18), click(900, 0.03) * 0.4))

def match_strike():
    d = 0.35; t = tt(d)
    scr = band(noise(0.12), 1500, 6000) * env(0.12, 0.002, curve=6)
    flare = band(noise(d), 300, 2500) * np.exp(-6 * t) * 0.6
    out = np.zeros(int(d * SR)); out[:len(scr)] += scr; s = int(0.08 * SR); out[s:] += flare[:len(out) - s]
    return norm(out)

def door_slide(d=0.4):
    t = tt(d); x = band(noise(d), 300, 2500) * (0.7 + 0.3 * np.sin(2 * np.pi * 30 * t))
    return norm(mix_(x * np.sin(np.pi * t / d) ** 0.8, np.concatenate([np.zeros(int((d - 0.05) * SR)), wood(500)]) * 0.7))

def key_turn(): return norm(mix_(click(2600, 0.02), np.concatenate([np.zeros(int(0.12 * SR)), click(1800, 0.03), np.zeros(int(0.08 * SR)), thump(300, 0.05)])))

def gull(d=0.5):
    t = tt(d); f = 1500 * (0.7 + 0.3 * np.sin(np.pi * t / d)) * (1 + 0.04 * np.sin(2 * np.pi * 22 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return norm(band(x, 600, 5000) * np.sin(np.pi * t / d) ** 1.5)

def chuff():
    return norm(mix_(band(noise(0.22), 120, 1400) * env(0.22, 0.004, curve=5), thump(60, 0.15) * 0.5))


# ------------------------------------------------------------------ case 06 effects: a clock shop in the rain
def patter(t0, t1, gain, pan=0.0, rate=55, lo=1800, hi=6000):
    """Rain as single soft drops (short filtered taps), never a hiss: a scatter of little ticks on glass and stone."""
    for tb in np.sort(rng.uniform(t0, t1, int((t1 - t0) * rate))):
        d = 0.018
        x = band(noise(d), lo, hi) * env(d, 0.001, curve=12)
        put(sfx, tb, x, gain * rng.uniform(0.3, 1.0), pan + rng.uniform(-0.7, 0.7))
def tick_tock(t0, t1, gain, period=1.0, f=(2600, 2100), pan=0.0):
    for k, tb in enumerate(np.arange(t0, t1, period / 2)):
        put(sfx, tb, click(f[k % 2], 0.025), gain, pan)
def shop_ticks(t0, t1, gain):
    """Many clocks at once, slightly out of step: the shop's ticking."""
    for (p, f, pn, g) in ((1.0, (2600, 2100), -0.4, 1.0), (2.0, (1500, 1250), 0.3, 0.9), (0.7, (3400, 3000), 0.6, 0.5), (1.0, (2200, 1900), -0.1, 0.6), (1.4, (1800, 1600), 0.1, 0.5)):
        tick_tock(t0 + rng.uniform(0, p / 2), t1, gain * g, p, f, pn)
def gong(f=110, d=3.0):
    return norm(bell(f, d, ((1, 1, 1.0), (2.76, 0.4, 2.2), (5.4, 0.18, 4.5), (8.9, 0.06, 7))))
def chime(f, d=1.6):
    return norm(bell(f, d, ((1, 1, 2.2), (2.0, 0.35, 3.5), (3.0, 0.15, 6), (4.2, 0.1, 9))))
def cuckoo_call(f=740):
    a = tt(0.16); b = tt(0.22)
    x1 = np.sin(2 * np.pi * f * a) * env(0.16, 0.01, curve=3)
    x2 = np.sin(2 * np.pi * f * 0.8 * b) * env(0.22, 0.01, curve=3)
    return norm(np.concatenate([x1, np.zeros(int(0.06 * SR)), x2]))
def door_bell():
    out = np.zeros(int(1.2 * SR))
    for k in range(5):
        x = chime(rng.uniform(1900, 2300), 0.6) * (0.7 ** k)
        i = int(k * 0.09 * SR); out[i:i + len(x)] += x[:len(out) - i]
    return norm(out)
def bolt_clack(): return norm(mix_(click(1400, 0.03), thump(220, 0.08) * 0.6))
def glass_lid(): return norm(mix_(click(3800, 0.02), chime(2900, 0.25) * 0.25, thump(400, 0.06) * 0.4))
def umbrella_shake(d=0.6):
    out = np.zeros(int(d * SR))
    for k in range(6):
        x = band(noise(0.06), 800, 5000) * env(0.06, 0.004, curve=7)
        i = int(k * d / 6 * SR); out[i:i + len(x)] += x[:len(out) - i]
    return norm(out)


# ------------------------------------------------------------------ case 07 effects: a street at midnight, a window
def rattle(d=0.9):
    """the watchman's rattle: a wooden ratchet, fast clacks that swell and fall away"""
    out = np.zeros(int(d * SR)); tb = 0.0
    while tb < d - 0.04:
        x = wood(rng.uniform(1100, 1400)) * (0.5 + 0.5 * np.sin(np.pi * tb / d)); i = int(tb * SR)
        out[i:i + len(x)] += x[:len(out) - i]; tb += 0.034
    return norm(out)
def tinkles(t0, n=14, spread=0.8, gain=0.1, pan=0.2):
    """glass landing: little bright clinks scattered over the next moment"""
    for k in range(n): put(sfx, t0 + spread * rng.random() ** 1.6, clink(rng.uniform(2600, 5600)), gain * rng.uniform(0.35, 1.0), pan + rng.uniform(-0.5, 0.5))
def window_smash():
    d = 1.0; out = np.zeros(int(d * SR))
    th = thump(90, 0.25); out[:len(th)] += th * 0.9
    b = band(noise(0.35), 1800, 9000) * env(0.35, 0.001, curve=7); out[:len(b)] += b * 1.1
    for k in range(10):
        y = clink(rng.uniform(2000, 5200)); s = int(rng.uniform(0, 0.2) * SR); out[s:s + len(y)] += y[:len(out) - s] * rng.uniform(0.4, 1)
    return norm(out)
def far_bark(t, gain=0.05, pan=0.7, n=2):
    for k in range(n): put(sfx, t + k * rng.uniform(0.28, 0.4), band(bark(), 300, 1800), gain * rng.uniform(0.7, 1), pan)
def stone_steps(t0, t1, step=0.45, gain=0.1):
    """boots on flagstones: a hard little knock, a scuff"""
    for k, tb in enumerate(np.arange(t0, t1, step)):
        s = mix_(thump(rng.uniform(140, 170), 0.06), click(rng.uniform(900, 1300), 0.02) * 0.5, band(noise(0.04), 1200, 4000) * env(0.04, 0.001, curve=10) * 0.2)
        put(sfx, tb, norm(s), gain, -0.2 if k % 2 else 0.2)
def stair_steps(t0, t1, step=0.5, gain=0.06):
    for k, tb in enumerate(np.arange(t0, t1, step)):
        put(sfx, tb, wood(rng.uniform(380, 460)), gain, -0.3)
        if k % 2: put(sfx, tb + 0.05, creak(0.3), gain * 0.5, -0.3)
def bell_toll(f=82, d=3.5):
    return norm(bell(f, d, ((1, 1, 0.9), (2.0, 0.5, 1.6), (2.76, 0.35, 2.4), (5.4, 0.15, 4))))

# ------------------------------------------------------------------ Iris's sounds
def chirp(f0=1400, f1=2300, d=0.09):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.6

def blip(f=2000, d=0.035):
    t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, np.minimum(t, d - t) / 0.003)

def scan_sweep(d=0.7):
    """a soft rising tone with a shimmer: the lens wakes"""
    t = tt(d); f = 600 * (4) ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    return x * np.sin(np.pi * t / d) ** 1.2 * (0.75 + 0.25 * np.sin(2 * np.pi * 18 * t))

def glitch(d=0.8):
    """a machine losing its thread: stuttering square chirps falling in pitch, no hiss"""
    out = np.zeros(int(d * SR)); t0 = 0.0; k = 0
    while t0 < d - 0.05:
        dd = rng.uniform(0.025, 0.06); tq = tt(dd); f = 1600 * (0.35) ** (t0 / d) * rng.choice([1, 1.5, 0.75])
        y = np.sign(np.sin(2 * np.pi * f * tq)) * 0.4 * np.minimum(1, np.minimum(tq, dd - tq) / 0.003)
        o = int(t0 * SR); out[o:o + len(y)] += band(y, 200, 5000)[:len(out) - o]; t0 += dd + rng.uniform(0.0, 0.03); k += 1
    return out

def sad_chirp(): return chirp(1500, 700, 0.28)

def coin_spin(d=0.9):
    """a ring spinning down on a floor: a ringing tone whose wobble speeds up and stops"""
    t = tt(d); rate = 8 + 40 * (t / d) ** 2
    ph = np.cumsum(rate) / SR
    x = bell(3900, d, ((1, 1, 2), (2.71, 0.4, 4))) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * ph)))
    return x * np.minimum(1, (d - t) / 0.05)

# ------------------------------------------------------------------ the music hall: an audience, a drum, a coin
def clap1():
    d = 0.035; return band(noise(d), 700, 5000) * env(d, 0.0008, curve=10)

def applause(t0, t1, gain, n=26, swell=0.5):
    """many people clapping, each at their own rate, swelling in and dying away"""
    for k in range(n):
        rate = rng.uniform(4.2, 6.5); tb = t0 + rng.uniform(0, 0.25); pan = rng.uniform(-0.9, 0.9); g = rng.uniform(0.4, 1.0)
        while tb < t1:
            e = min(1, (tb - t0) / swell, (t1 - tb) / 0.9)
            put(sfx, tb, clap1(), gain * g * e * rng.uniform(0.7, 1), pan); tb += 1 / rate * rng.uniform(0.9, 1.1)

def crowd_gasp(d=0.6):
    """a room drawing breath at once: low breathy swell, cut off"""
    t = tt(d); x = band(noise(d), 350, 2200) * (t / d) ** 0.6 * np.minimum(1, (d - t) / 0.05)
    return norm(mix_(x, band(noise(d), 120, 500) * (t / d) * 0.5))

def oooh(d=1.2, f=210):
    """an audience going 'ooh': many voices sliding together"""
    t = tt(d); x = np.zeros_like(t)
    for k in range(10):
        ff = f * rng.uniform(0.85, 1.4) * (1 + 0.15 * np.sin(np.pi * t / d)) * (1 + 0.01 * np.sin(2 * np.pi * rng.uniform(4, 7) * t))
        ph = 2 * np.pi * np.cumsum(ff) / SR; x += np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)
    return norm(band(x, 150, 1800) * np.sin(np.pi * t / d) ** 1.2)

def coin_flick():
    return norm(mix_(click(3400, 0.02), bell(4200, 0.8, ((1, 1, 3), (2.71, 0.5, 5), (5.2, 0.2, 9))) * 0.8))

def slap():
    return norm(mix_(band(noise(0.06), 600, 4000) * env(0.06, 0.0005, curve=10), thump(160, 0.08) * 0.6))

def roll_var(t0, t1, gain, period0=0.05, period1=0.05, swell=True, pan=-0.1):
    """a snare roll whose strokes can slow (the slow-motion open)"""
    tb = t0; k = 0
    while tb < t1:
        u = (tb - t0) / max(t1 - t0, 1e-6)
        h = band(noise(0.06), 700, 6000) * env(0.06, 0.001, curve=8)
        g = (0.35 + 0.65 * u ** 1.4) if swell else 1.0
        put(sfx, tb, h, gain * g * (1.0 if k % 2 else 0.8), pan); tb += period0 + (period1 - period0) * u; k += 1

def piano(f, d=0.5, bright=0.55):
    """a slightly out-of-tune upright: two strings, a hammer"""
    return 0.6 * pluck(f, d, bright) + 0.4 * pluck(f * 1.004, d, bright)

# ------------------------------------------------------------------ cues
g = C.get
CO1, FREEZE, FRZ2, REWIND, INTRO, UPG = g('CO1'), g('FREEZE'), g('FRZ2'), g('REWIND'), g('INTRO'), g('UPG')
LUCKY, GONE, INHAND, VAN, SPREAD = g('LUCKY'), g('GONE'), g('INHAND'), g('VAN'), g('SPREAD')
REPLAY0, SLEEVE0, CORRECT, POINTM, ONCE, PRODUCE, REPEAT = g('REPLAY0'), g('SLEEVE0'), g('CORRECT'), g('POINTM'), g('ONCE'), g('PRODUCE'), g('REPEAT')
STALL, THREEF, SMILE, JOB, FINAL, FLIP, RISE, CATCH = g('STALL'), g('THREEF'), g('SMILE'), g('JOB'), g('FINAL'), g('FLIP'), g('RISE'), g('CATCH')
PNT, GASP, USED, USING, POINTT, FOUND, SODID, DONT, FLICK = g('PNT'), g('GASP'), g('USED'), g('USING'), g('POINTT'), g('FOUND'), g('SODID'), g('DONT'), g('FLICK')
CLAP0, CLAP1 = g('CLAP0'), g('CLAP1')

# ------------------------------------------------------------------ the music: a music-hall oom-pah in F, piano and a brushed snare
BEAT = 0.42
PROG = [(41, (57, 60, 65)), (36, (55, 58, 64)), (41, (57, 60, 65)), (46, (58, 62, 65)),
        (41, (57, 60, 65)), (36, (55, 58, 64)), (38, (57, 62, 65)), (36, (55, 60, 64))]     # F C7 F Bb F C7 Dm C
TUNE = [[(0, 72), (1, 74), (2, 76), (3, 77)], [(0, 79), (2, 76)], [(0, 77), (1, 76), (2, 74), (3, 72)], [(0, 74), (2, 70)],
        [(0, 72), (1, 77), (2, 81), (3, 79)], [(0, 76), (2, 72)], [(0, 74), (1, 77), (2, 76), (3, 74)], [(0, 72), (2, 67)]]

def section(t):
    if t < INTRO: return None                       # the cold open: its own sound
    if t < GONE - 0.1: return 'soft'                # the hall settling in, under the narrator and Iris
    if t < REPLAY0 - 0.05: return 'show'            # the vanish: the band plays him on
    if t < CORRECT + 0.1: return None               # the replay: tape and hum
    if t < FINAL - 0.1: return 'soft'
    if t < USING - 0.3: return None                 # the final trick: just the drum, then the gasp
    if t > DUR - 0.35: return None
    return 'show'

for n in range(int(DUR / BEAT) + 1):
    tb = n * BEAT; sec = section(tb)
    if sec is None: continue
    bt, bar = n % 4, n // 4
    bass, chord = PROG[bar % 8]
    if bt in (0, 2):
        put(music, tb, piano(mtof(bass if bt == 0 else bass + 7), 0.4, 0.45), 0.36 if sec == 'show' else 0.26, -0.1)
    else:
        for m in chord: put(music, tb, piano(mtof(m), 0.22, 0.6), 0.12 if sec == 'show' else 0.08, 0.15)
    put(music, tb + BEAT / 2, shaker(0.05), 0.02 if sec == 'show' else 0.012, -0.3)
    if bt in (1, 3): put(music, tb, snap_(0.08), 0.05 if sec == 'show' else 0.03, 0.25)
    if sec == 'show':
        for b, m in TUNE[bar % 8]:
            if b == bt: put(music, tb, piano(mtof(m), 0.5, 0.7), 0.16, 0.2)

# ---- the cold open: the roll under "Watch the coin!", the flick, slow motion (the roll stretches out), the freeze
put(music, 0.0, pad([mtof(41), mtof(48), mtof(53)], FREEZE + 0.3, 0.05, 0.3), 0.14)
roll_var(0.0, CO1, 0.13, 0.05, 0.05, swell=True)
put(sfx, CO1 - 0.02, coin_flick(), 0.16, 0.05)
put(sfx, CO1, whoosh(FREEZE - CO1, 150, 1400, 0.5), 0.08)
roll_var(CO1, FREEZE - 0.05, 0.12, 0.08, 0.32, swell=False)            # the drum slowing with the picture
for tb in np.arange(CO1 + 0.1, FREEZE, 0.6): put(sfx, tb, thump(50, 0.35), 0.18)
put(sfx, FREEZE, shutter(), 0.3); put(sfx, FREEZE, thump(42, 0.9), 0.4); put(sfx, FREEZE + 0.02, impact(0.6), 0.14)
put(sfx, FREEZE + 0.3, sting((77, 84, 89), 53), 0.11)
put(sfx, FRZ2, shutter(), 0.26); put(sfx, FRZ2, thump(46, 0.7), 0.28)
put(music, FREEZE, pad([mtof(40), mtof(47), mtof(52), mtof(55)], REWIND - FREEZE + 0.2, 0.2, 0.2), 0.12)   # held breath
ticks(FRZ2 + 0.6, REWIND - 0.05, 2.0, 3.2, 0.12, 2300)                    # the clock on the dare
put(sfx, WT('dare', 'find') - 0.03, stamp(), 0.26)
# rewind to a minute earlier
def backspin(d):
    t = tt(d); u = t / d
    f = 900 * (0.25 + 0.75 * (1 - 4 * u * (1 - u))) * (1 + 0.12 * np.sin(2 * np.pi * 17 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, np.minimum(t, d - t) / 0.03)
put(sfx, REWIND - 0.02, scratch(), 0.3, -0.1)
put(sfx, REWIND + 0.05, backspin(INTRO - REWIND - 0.05), 0.1)
put(sfx, INTRO, impact(0.8), 0.2); put(sfx, INTRO, sting((77, 81, 84), 53), 0.13)
put(sfx, WT('intro', 'two'), pop(700, 1300, 0.07), 0.1)
# Iris wakes, upgraded: a stutter, a rising chirp, the sweep; a camera-shutter rattle on "a thousand frames"
for k in range(3): put(sfx, UPG + 0.1 + 0.07 * k, blip(1400 + 500 * k), 0.04, 0.2)
put(sfx, UPG + 0.32, chirp(900, 2600, 0.25), 0.06, 0.2)
put(sfx, UPG + 0.4, scan_sweep(0.7), 0.05, 0.2)
for k in range(8): put(sfx, WT('upg', 'thousand') + k * 0.045, click(2800, 0.015), 0.04, 0.25)

# ---- the vanish: into the hand; the sleeve; gone! the band, the applause, an ooh
put(sfx, INHAND + 0.2, click(2600, 0.02), 0.05, 0.1)
put(sfx, VAN - 0.04, whoosh(0.3, 600, 5000, 0.6), 0.07, 0.1)
put(sfx, VAN + 0.05, sparkle(), 0.09)
put(sfx, VAN + 0.05, sting((77, 84, 89), 53), 0.12)
put(sfx, SPREAD, oooh(1.3), 0.08)
applause(CLAP0, CLAP1, 0.03)

# ---- the replay: the tape winds down to slow motion, a low hum while Iris scrubs; she points; back to speed
put(sfx, REPLAY0 - 0.05, tape(0.6, up=False), 0.07)
put(music, REPLAY0, pad([mtof(41), mtof(48), mtof(56)], CORRECT - REPLAY0, 0.4, 0.3), 0.12)      # a slowed, wrong-footed chord, no hum
for tb in np.arange(REPLAY0 + 0.6, CORRECT - 0.2, 0.5): put(sfx, tb, blip(1800, 0.025), 0.02, 0.25)
put(sfx, SLEEVE0 + 0.1, beep(1500, 0.08), 0.05, 0.25)
put(sfx, POINTM - 0.02, pop(800, 1600, 0.07), 0.12, 0.2); put(sfx, POINTM, sting((77, 84, 81), 53), 0.11)   # the machine's first point
put(sfx, CORRECT - 0.08, tape(0.35, up=True), 0.05)
# once more: the coin comes back out of nowhere
put(sfx, PRODUCE, sparkle(), 0.06)
put(sfx, ONCE + 0.05, roll(0.5), 0.08, -0.1); put(sfx, ONCE + 0.55, click(2000, 0.03), 0.06)

# ---- three clues: a cut on each, a stamp as he names it
for c, ts, notes in zip((C['C1'], C['C2'], C['C3']), C['STAMPS'], ((65, 69, 72), (77, 81, 84), (65, 68, 72))):
    put(sfx, c - 0.06, whoosh(0.22, 600, 6000, 0.8), 0.07)
    put(sfx, ts - 0.03, stamp(), 0.3); put(sfx, ts, sting(notes, 53), 0.1)
put(sfx, WT('c2', 'cut') + 0.02, rip(0.12), 0.05, 0.2)
put(sfx, C['STAMPS'][2] + 0.5, beep(880, 0.08), 0.04, -0.2)          # the red ring on her face

# ---- the final trick: the drum roll from "And for my final trick", the toss, the flip; the drum cuts dead at the catch
roll_var(FINAL + 0.2, CATCH, 0.16, 0.05, 0.045, swell=True)
put(music, FINAL, pad([mtof(40), mtof(47), mtof(52)], CATCH - FINAL, 0.6, 0.02), 0.1)
put(sfx, FLIP - 1.95, click(2400, 0.02), 0.05); put(sfx, FLIP - 1.5, slap(), 0.06)      # the little toss
put(sfx, FLIP - 0.02, coin_flick(), 0.16, 0.05)
put(sfx, FLIP + 0.1, whoosh(CATCH - FLIP - 0.1, 300, 3000, 0.8), 0.08, -0.2)
put(sfx, RISE + 0.05, rustle(0.35), 0.06, -0.2)
put(sfx, CATCH, slap(), 0.24, -0.2); put(sfx, CATCH + 0.01, impact(0.5), 0.12)
put(sfx, CATCH + 0.05, crowd_gasp(0.45), 0.1)
# the cane comes out at her; the hall turns and gasps
put(sfx, PNT - 0.1, whoosh(0.35, 300, 3000, 0.7), 0.08, 0.2)
put(sfx, PNT + 0.1, sting((76, 83, 88), 52), 0.13)
put(sfx, GASP - 0.1, crowd_gasp(0.55), 0.14)
put(sfx, GASP + 0.4, oooh(1.4, 190), 0.06)
# Holmes's point: his digit flips to 2
put(sfx, POINTT - 0.02, pop(800, 1600, 0.07), 0.12); put(sfx, POINTT, sting((77, 84, 89), 53), 0.12)
put(sfx, FOUND + 0.15, sad_chirp(), 0.04, 0.25)
# coin over the knuckles
for k, tb in enumerate(np.arange(USING + 0.05, POINTT + 0.1, 1 / 2.4)): put(sfx, tb, clink(rng.uniform(3600, 4200)), 0.025, -0.15)
put(sfx, SODID + 0.1, sparkle(), 0.06)

# ---- the end. "Don't watch the coin." a riser; the flick; the coin rings up out of frame and on into the open,
# where Bellamy is about to say "Watch the coin!": the bed's tail folds onto its start, so the loop has no seam
put(sfx, DONT + 0.1, vertigo(FLICK - DONT - 0.1), 0.05)
put(sfx, FLICK - 0.02, coin_flick(), 0.2, 0.05)
put(sfx, FLICK + 0.02, whoosh(DUR - FLICK + 0.3, 400, 6000, 0.85), 0.1)
roll_var(DUR - 0.3, DUR - 0.01, 0.05, 0.05, 0.05, swell=True)          # the roll picks up under the cut and runs on into the open

# Iris: a chirp before each line; a blip as each readout types
for c in TL['chunks']:
    if c.get('who') == 'iris': put(sfx, c['start'] - 0.1, chirp(), 0.05, 0.25)
for ti in C['HUDITEMS']:
    for k in range(4): put(sfx, ti + k * 0.055, blip(2300 + 120 * (k % 2)), 0.016, 0.3)

# ------------------------------------------------------------------ duck the music under the voice, write
vo = np.zeros(int(DUR * 100) + 1)
for c in TL['chunks']: vo[int(c['start'] * 100):int(c['end'] * 100) + 1] = 1
sm = np.zeros_like(vo); a_att, a_rel = 1 - np.exp(-1 / 4), 1 - np.exp(-1 / 30)
for i in range(1, len(vo)):
    sm[i] = sm[i - 1] + (a_att if vo[i] > sm[i - 1] else a_rel) * (vo[i] - sm[i - 1])
duck = 1 - 0.5 * sm
dk = np.interp(np.arange(music.shape[1]) / SR, np.arange(len(duck)) / 100, duck)
dk[N:] = np.interp(np.arange(music.shape[1] - N) / SR, np.arange(len(duck)) / 100, duck)

bed = music * 0.3 * dk + sfx * 0.7
bed[:, :bed.shape[1] - N] += bed[:, N:]; bed = bed[:, :N]          # fold the tail onto the start: the loop has no seam
peak = np.abs(bed).max(); bed *= 0.6 / peak
pcm = (np.clip(bed, -1, 1).T * 32767).astype(np.int16)
with wave.open(os.path.join(HERE, 'bed.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f'bed.wav: {DUR:.2f}s, music peak {np.abs(music).max():.2f}, sfx peak {np.abs(sfx).max():.2f}, mix peak {peak:.2f}')
