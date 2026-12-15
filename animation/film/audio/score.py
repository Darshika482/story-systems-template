#!/usr/bin/env python3
"""Music bed and sound effects for the film, synthesised from scratch with numpy (no samples, no services).

    python3 film/audio/score.py      ->  film/audio/bed.wav  (48 kHz stereo: music + effects, ducked under the narration)

The narration itself stays in narration.wav; film/encode.sh mixes the two.
Every cue is placed from timeline.json, so re-timing the narration moves the effects with it; the coughs, key presses,
the unlock and the Friday whip come from cues.json, the same times film.js animates them on.
The film loops (its last frame is its first), so the bed does too: whatever rings past the end is wrapped round onto the start.
"""
import json, os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FILM = os.path.dirname(HERE)
SR = 48000
rng = np.random.default_rng(7)

TL = json.load(open(os.path.join(FILM, 'timeline.json')))
chunks = {c['key']: c for c in TL['chunks']}
DUR = round(TL['duration'] * 30) / 30          # whole frames, as film.js counts them
N = int(round(DUR * SR))
WRAP = 4.0                                     # seconds of tail rendered past the end, then folded onto the start
def T(k, frac=0.0):
    c = chunks[k]; return c['start'] + (c['end'] - c['start']) * frac
def TE(k): return chunks[k]['end']
CUE = json.load(open(os.path.join(FILM, 'cues.json')))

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
    """FFT band-pass (brick wall, softened)."""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))

def env(d, a=0.005, r=None, curve=6.0):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4))
    return e * np.exp(-curve * t / d) if r is None else e * np.exp(-t / r)

def noise(d): return rng.standard_normal(int(d * SR))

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
    for r, a, dec in partials:
        x += a * np.sin(2 * np.pi * f * r * t) * np.exp(-dec * t)
    return x * np.minimum(1, t / 0.002)

def marimba(f, d=0.6): return bell(f, d, ((1, 1, 6), (3.93, 0.25, 16), (9.2, 0.05, 30)))
def musicbox(f, d=1.6): return bell(f, d, ((1, 1, 1.8), (2.0, 0.3, 4), (5.4, 0.12, 9), (8.9, 0.05, 14)))

def shaker(d=0.07):
    x = band(noise(d), 5000, 14000); return x * env(d, 0.004, curve=9)

def pad(freqs, d, a=1.5, rel=1.5):
    t = tt(d); x = np.zeros_like(t)
    for f in freqs:
        for det in (-0.004, 0.0, 0.004):
            for k in range(1, 6):
                x += (1 / k) ** 1.6 * np.sin(2 * np.pi * f * (1 + det) * k * t + rng.uniform(0, 6.28))
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / rel)
    return x / (len(freqs) * 6) * e * (0.85 + 0.15 * np.sin(2 * np.pi * 0.23 * t))

# ------------------------------------------------------------------ the score
BEAT = 0.6                      # 100 bpm
BAR = 4 * BEAT
GRID0 = 2.4                     # the groove lands with the splash
CHORDS = [  # (bass root, bass fifth, walk-up note)  Dm - Bb - Gm - A
    (38, 45, 44), (34, 41, 42), (43, 38, 44), (45, 40, 37)]
MOTIF = [  # 4 bars of (beat, midi) for the sneaky celesta line
    [(0, 74), (1, 77), (1.5, 76), (2, 74), (3, 69)],
    [(0, 70), (1, 74), (1.5, 72), (2, 70), (3, 65)],
    [(0, 67), (0.5, 70), (1, 74), (2, 72), (3, 70)],
    [(0, 69), (1, 73), (1.5, 76), (2, 73), (3.5, 69)]]

def section(t):
    if t < GRID0 - 0.01: return 'intro'
    if t < TE('host') + 0.1: return 'day'
    if t < T('night1'): return 'night'
    if t < T('friday'): return 'heist'
    if t < T('real') + 0.4: return 'suspense'
    if t < T('night2') - 0.3: return 'day'
    if t < TE('takeyou') + 0.06: return 'fog'
    if t < YARD0 - 0.01: return 'baker'
    if t < CLEAN - 0.01: return 'yard'
    return 'end'

# the ending: 221B in half time; Holmes walks out conducting and the groove comes back with the yard he builds;
# it resolves on a major chord for the clean air, then the fog pad returns and rings round into the opening
YARD0 = GRID0 + np.ceil((106.75 - GRID0) / BEAT) * BEAT           # first beat after Holmes starts conducting
CLEAN = GRID0 + np.floor((T('cleanair') - GRID0) / BEAT) * BEAT      # the beat YOU sinks back on
DOOR, BUILD0, PLANTS0 = 106.05, 106.75, T('plants') + 0.1             # film.js DOOR_OPEN, BUILD0, PLANTS0

bar = 0
tb = GRID0
while tb < DUR:
    sec = section(tb)
    root, fifth, walk = CHORDS[bar % 4]
    motif = MOTIF[bar % 4]
    if sec == 'day':
        for b, m in ((0, root), (1, fifth), (2, root), (3, fifth), (3.5, walk)):
            put(music, tb + b * BEAT, pluck(mtof(m), 0.45), 0.55 if b % 1 == 0 else 0.4)
        for k in range(8):
            put(music, tb + (k + 0.5) * BEAT / 2 * 1.0 + 0.0, shaker(), 0.05 if k % 2 else 0.08, -0.5)
        if (bar // 4) % 2 == 1:
            for b, m in motif:
                put(music, tb + b * BEAT, marimba(mtof(m)), 0.2, 0.35)
    elif sec == 'night':
        for b, m in ((0, root), (2, fifth)):
            put(music, tb + b * BEAT, pluck(mtof(m), 0.7, 0.5), 0.45)
        if bar % 2 == 0:
            for b, m in motif[:3]:
                put(music, tb + b * BEAT, musicbox(mtof(m + 12)), 0.07, 0.4)
    elif sec == 'heist':
        for k in range(8):   # staccato eighths, root / fifth
            put(music, tb + k * BEAT / 2, pluck(mtof(root if k % 2 == 0 else fifth), 0.22, 0.6), 0.42 if k % 2 == 0 else 0.3)
        for k in range(4):
            put(music, tb + (k + 0.5) * BEAT, shaker(0.05), 0.06, -0.5)
        if bar % 2 == 1:
            for b, m in motif[:2]:
                put(music, tb + b * BEAT, marimba(mtof(m - 12)), 0.16, 0.3)
    elif sec == 'baker':
        # half-time music box with the motif (only up to where the yard groove takes over)
        for b, m in motif:
            if tb + b * BEAT < YARD0 - 0.05: put(music, tb + b * BEAT * 1.0, musicbox(mtof(m + 12), 2.0), 0.13, 0.25)
        put(music, tb, pluck(mtof(root), 1.0, 0.4), 0.35)
    tb += BAR; bar += 1

# the yard groove, beat by beat, so it can start on the beat Holmes lifts the pipe and stop on the one YOU sits back on
for k, tb in enumerate(np.arange(YARD0, CLEAN - 0.01, BEAT)):
    n = int(round((tb - GRID0) / BEAT)); bt = n % 4; root, fifth, walk = CHORDS[(n // 4) % 4]
    put(music, tb, pluck(mtof(root if bt % 2 == 0 else fifth), 0.45), 0.55)
    if bt == 3: put(music, tb + BEAT / 2, pluck(mtof(walk), 0.4), 0.4)
    put(music, tb + BEAT / 2, shaker(), 0.07, -0.5); put(music, tb + BEAT / 4 * 3, shaker(0.05), 0.04, -0.5)
    for b, m in MOTIF[(n // 4) % 4]:
        if int(b) == bt: put(music, tb + (b - bt) * BEAT, marimba(mtof(m)), 0.2, 0.35)

# suspense on Friday: a low drone and a heartbeat; then the reveal sting
d0, d1 = T('friday') + 0.2, T('real') + 0.5
put(music, d0, pad([mtof(38), mtof(45), mtof(50)], d1 - d0, 1.5, 0.6), 0.35)
for k in np.arange(d0 + 0.4, d1 - 0.4, 0.85):
    put(music, k, np.sin(2 * np.pi * 55 * tt(0.25)) * env(0.25, 0.004, curve=10), 0.35)
    put(music, k + 0.22, np.sin(2 * np.pi * 52 * tt(0.2)) * env(0.2, 0.004, curve=10), 0.22)

# the fog: a dark pad that swells, under a rumble
f0, f1 = T('night2'), TE('takeyou') + 0.1
put(music, f0, pad([mtof(38), mtof(41), mtof(45), mtof(50)], f1 - f0, 2.5, 0.4), 0.3)
# Baker Street: a soft pad under the music box
b0 = TE('takeyou') + 0.06
put(music, b0, pad([mtof(50), mtof(53), mtof(57)], YARD0 + 0.6 - b0, 1.0, 1.2), 0.16)
# the clean air: D major (the whole film sits in D minor), rung once and held
for m, g in ((62, 0.22), (66, 0.17), (69, 0.16), (74, 0.12), (38, 0.3)):
    put(music, CLEAN, musicbox(mtof(m), 3.2) if m > 50 else pluck(mtof(m), 2.6, 0.4), g)
put(music, CLEAN, pad([mtof(50), mtof(54), mtof(57), mtof(62)], T('comesback') + 0.4 - CLEAN, 0.6, 1.0), 0.16)
# the fog comes back: the dark pad from the night swells again and rings on past the end, into the first second
c0 = T('comesback') - 0.1
put(music, c0, pad([mtof(38), mtof(41), mtof(45), mtof(50)], DUR + 2.2 - c0, 1.8, 2.0), 0.32)

# ------------------------------------------------------------------ effects
def whoosh(d=0.6, lo=300, hi=3000, peak=0.5):
    x = band(noise(d), lo, hi); t = tt(d)
    e = np.where(t < d * peak, (t / (d * peak)) ** 2, ((d - t) / (d * (1 - peak))) ** 1.5)
    return x * e / (np.abs(x).max() + 1e-9)

def pop(f0=900, f1=260, d=0.07):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.002, curve=5)

def splash(d=0.7):
    x = band(noise(d), 400, 5000) * env(d, 0.004, curve=7)
    for _ in range(8):
        dd = rng.uniform(0.04, 0.09); f = rng.uniform(700, 1600)
        y = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * tt(dd) / dd)) / SR) * env(dd, 0.002)
        i = int(rng.uniform(0.05, 0.6) * d * SR); seg = x[i:i + len(y)]; seg += 0.25 * y[:len(seg)]
    return x / np.abs(x).max()

def cough(a=1.0, lo=250, hi=2600, f0=160):
    d = 0.16 + 0.1 * a; x = band(noise(d), lo, hi) * env(d, 0.006, curve=8)
    x += 0.3 * np.sin(2 * np.pi * f0 * rng.uniform(0.9, 1.1) * tt(d)) * env(d, 0.006, curve=10)
    return x / np.abs(x).max()

def rustle(d=0.6):
    # fabric on fabric: filtered noise in small irregular scrapes
    x = band(noise(d), 900, 6000); t = tt(d)
    g = np.interp(t, np.linspace(0, d, 12), np.abs(rng.standard_normal(12)))
    return x * g * np.minimum(1, np.minimum(t, d - t) / 0.05) / (np.abs(x).max() + 1e-9)

def zipper(d=0.33):
    t = tt(d); teeth = np.sin(2 * np.pi * np.cumsum(70 + 160 * t / d) / SR) > 0.6
    x = band(noise(d), 1500, 8000) * (0.35 + teeth)
    return x * np.minimum(1, np.minimum(t, d - t) / 0.02) / (np.abs(x).max() + 1e-9)

def click(f=3200, d=0.04):
    return (band(noise(d), 2000, 9000) * 0.4 + np.sin(2 * np.pi * f * tt(d))) * env(d, 0.0005, curve=12)

def thump(f=80, d=0.25):
    t = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.8 * np.exp(-t * 30))) / SR) * env(d, 0.002, curve=8)

def beep(f=1000, d=0.12):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(6 * np.pi * f * t)
    return x * np.minimum(1, np.minimum(t, d - t) / 0.004)

def siren_chirp():
    d = 0.5; t = tt(d); f = 650 + 650 * np.sin(np.pi * t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.3 * np.sin(3 * ph) + 0.15 * np.sin(5 * ph)
    return x * np.minimum(1, np.minimum(t, d - t) / 0.02)

def creak(d=0.6):
    t = tt(d); f = 140 + 35 * np.sin(2 * np.pi * 3 * t) + rng.standard_normal(len(t)).cumsum() * 0.02
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 9))
    return band(x, 200, 3000) * np.sin(np.pi * t / d) ** 0.7 / 2

def squelch(d=0.25):
    x = band(noise(d), 120, 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * tt(d))); return x * env(d, 0.01, curve=4) / np.abs(x).max()

def rumble(d, lo=25, hi=160):
    x = band(noise(d), lo, hi); t = tt(d); e = np.sin(np.pi * t / d) ** 1.2
    return x * e / np.abs(x).max()

def sparkle():
    out = np.zeros(int(0.6 * SR))
    for i, f in enumerate((2637, 3136, 3951)):
        y = bell(f, 0.4, ((1, 1, 9), (2.0, 0.2, 14))); s = int(i * 0.06 * SR); out[s:s + len(y)] += y[:len(out) - s]
    return out / 2

def sting():
    x = np.zeros(int(1.0 * SR))
    for f in (mtof(86), mtof(93), mtof(74)): x += bell(f, 1.0) * 0.4
    th = thump(55, 0.4); x[:len(th)] += th * 0.9
    return x / np.abs(x).max()

def crickets(t0, t1, gain):
    t = t0
    while t < t1:
        f = rng.uniform(4300, 4900); burst = np.zeros(int(0.16 * SR))
        for k in range(3):
            y = np.sin(2 * np.pi * f * tt(0.035)) * np.sin(np.pi * tt(0.035) / 0.035)
            s = int(k * 0.05 * SR); burst[s:s + len(y)] += y
        fade = min(1, (t - t0) / 1.0, (t1 - t) / 1.0)
        put(sfx, t, burst, gain * fade * rng.uniform(0.5, 1), rng.uniform(-0.8, 0.8))
        t += rng.uniform(0.25, 0.55)

def footsteps(t0, t1, step=0.17, gain=0.35):
    for k, t in enumerate(np.arange(t0, t1, step)):
        scuff = band(noise(0.05), 800, 4000) * env(0.05, 0.001, curve=10)
        step_x = thump(rng.uniform(90, 120), 0.09); step_x[:len(scuff)] += 0.3 * scuff[:len(step_x)]
        put(sfx, t, step_x, gain, -0.2 if k % 2 else 0.2)

# the fall, the splash, the cough
put(sfx, 0.05, whoosh(2.2, 200, 2500, 0.75), 0.35)
put(sfx, 2.4, splash(), 0.55)
put(sfx, 2.42, thump(70, 0.3), 0.4)
for t, a in CUE['holmesCough']: put(sfx, t - 0.03, cough(a), 0.16 + 0.24 * a, -0.15)
# London thought bubble
put(sfx, T('london') - 0.05, pop(500, 900, 0.09), 0.35, 0.3)
put(sfx, TE('london') + 0.05, pop(900, 300, 0.08), 0.3, 0.3)
# the whip to the grill, charcoal catching, smoke into the tent
put(sfx, 11.3, whoosh(0.5, 400, 4000, 0.5), 0.4)
put(sfx, T('grill', 0.25), rumble(0.9, 60, 900), 0.4, 0.3)
put(sfx, T('grill', 0.6), whoosh(1.0, 200, 1500, 0.4), 0.18, 0.2)
# reading YOU: the magnifier glint, the anchor, three wives, x3
put(sfx, T('read') + 0.4, sparkle(), 0.25, 0.4)
put(sfx, T('sailor') + 0.1, pop(), 0.35, -0.3)
for i in range(3): put(sfx, T('sailor', 0.55) + i * 0.12, pop(700 + 120 * i, 300, 0.06), 0.3, 0.2 * i)
put(sfx, T('sailor', 0.8), bell(1568, 0.5), 0.25, 0.4)
# clean shoes sparkle, mud squelch, four wives
put(sfx, T('mud') + 0.3, sparkle(), 0.25, -0.2)
for t in (T('rub') + 0.25, T('rub') + 0.65): put(sfx, t, squelch(), 0.35, -0.1)
for i in range(3): put(sfx, T('four') - 0.05 + i * 0.06, pop(700 + 120 * i, 300, 0.06), 0.28, 0.2 * i)
put(sfx, T('four', 0.6), pop(1100, 400, 0.07), 0.35, 0.4)
put(sfx, T('four', 0.62), bell(2093, 0.6), 0.25, 0.4)
# hungry brain, crossword, podcast, "!" and ARRESTED
put(sfx, T('hungry') + 0.1, rumble(0.9, 40, 220), 0.45)
put(sfx, T('crossword') + 0.2, band(noise(0.35), 2500, 9000) * env(0.35, 0.01, curve=5), 0.18, 0.3)
put(sfx, T('podcast') + 0.3, beep(1200, 0.06), 0.15, 0.2); put(sfx, T('podcast') + 0.38, beep(1800, 0.06), 0.15, 0.2)
put(sfx, T('solves') + 0.1, sting(), 0.4)
put(sfx, T('host') + 0.05, thump(90, 0.2), 0.45); put(sfx, T('host') + 0.07, click(2600, 0.05), 0.2)
# 3 a.m.: crickets, the REC beep, into the phone
crickets(TE('host') + 0.4, TE('nomore') + 0.5, 0.05)
put(sfx, T('3am') + 0.2, beep(1000, 0.1), 0.12, 0.3)
put(sfx, T('street') - 0.3, whoosh(0.55, 800, 7000, 0.9), 0.3)
# morning: sirens, nine handcuffs
put(sfx, T('morning') - 0.1, siren_chirp(), 0.18, 0.3); put(sfx, T('morning') + 0.45, siren_chirp(), 0.14, 0.3)
for k in range(9):
    t = T('morning') + 0.4 + k * 0.24
    put(sfx, t, click(3200, 0.03), 0.22, -0.6 + k * 0.15); put(sfx, t + 0.05, click(2700, 0.03), 0.18, -0.6 + k * 0.15)
# unplug
put(sfx, T('unplug') + 0.45, pop(400, 150, 0.06), 0.4)
t = tt(0.5); put(sfx, T('unplug') + 0.5, np.sin(2 * np.pi * np.cumsum(500 * (80 / 500) ** (t / 0.5)) / SR) * env(0.5, 0.005, curve=3), 0.16)
# the hat of smoke, the station
crickets(T('night1'), T('station') + 0.6, 0.045)
put(sfx, T('hat') + 0.4, whoosh(0.8, 200, 2000, 0.3), 0.25)
put(sfx, T('station') + 0.6, whoosh(0.7, 300, 5000, 0.5), 0.35)
put(sfx, T('cold') + 0.05, whoosh(0.5, 400, 3000, 0.4), 0.3)
for k in range(4): put(sfx, T('cold') + 0.95 + k * 0.45, mix_(thump(160, 0.08) * 0.6, click(1300, 0.04)), 0.35, 0.3 - 0.2 * k)
put(sfx, T('cold') + 1.2, bell(1760, 0.6), 0.2)
put(sfx, T('chief') + 0.3, click(3200, 0.03), 0.25); put(sfx, T('chief') + 0.36, click(2700, 0.03), 0.2)
# the code lock
put(sfx, T('lock') + 0.05, whoosh(0.55, 400, 5000, 0.5), 0.35)
for k, t in enumerate(CUE['youTaps']): put(sfx, t, click(2400, 0.03), 0.12, 0.15); put(sfx, t + 0.01, beep(1400 + 80 * k, 0.07), 0.13, 0.2)
for k, t in enumerate(CUE['holmesTaps']): put(sfx, t, click(4200, 0.025), 0.1, 0.1); put(sfx, t + 0.01, beep(1400 + 80 * k, 0.07), 0.13, 0.15)
put(sfx, CUE['unlock'], bell(1047, 0.5), 0.2); put(sfx, CUE['unlock'] + 0.12, bell(1568, 0.7), 0.2)
put(sfx, CUE['doorRoll'][0], zipper(CUE['doorRoll'][1] - CUE['doorRoll'][0]), 0.18, 0.1)
# fabric: Holmes shuffling in and out of the tent
for t0, t1 in ((14.95, 15.75), (17.3, 17.9), (TE('host') + 0.8, TE('host') + 2.2), (T('night1') - 0.75, T('night1') - 0.1), (60.42, 61.1)):
    put(sfx, t0, rustle(t1 - t0), 0.07, 0.1)
# Friday: the whip, a little splash, the reveal
put(sfx, CUE['fridayWhip'][0], whoosh(CUE['fridayWhip'][1] - CUE['fridayWhip'][0], 300, 4000, 0.5), 0.35)
put(sfx, T('friday', 0.75), splash(0.5), 0.25, -0.3)
put(sfx, T('real'), sting(), 0.45)
put(sfx, T('real') + 0.6, whoosh(0.9, 150, 900, 0.3), 0.16)
# Saturday, the mayor, the last neighbour
put(sfx, T('saturday') - 0.6, whoosh(1.2, 300, 3000, 0.5), 0.25)
put(sfx, T('mayor') - 0.1, whoosh(0.6, 400, 5000, 0.5), 0.3)
put(sfx, T('films') + 0.3, whoosh(0.9, 300, 6000, 0.55), 0.4)
# the detectives: siren, the gate, the hat, the shoes, the run, the ring
put(sfx, T('police') - 0.2, siren_chirp(), 0.2, 0.4); put(sfx, T('police') + 0.35, siren_chirp(), 0.15, 0.4)
put(sfx, T('police') + 0.2, creak(0.65), 0.3, 0.3)
put(sfx, T('gnome') + 0.35, pop(600, 300, 0.07), 0.3)
put(sfx, T('shoes') + 1.35, sting(), 0.35)
footsteps(T('makes') + 0.05, T('marriage') + 0.85, 0.16, 0.3)
put(sfx, T('marriage') + 0.2, bell(2900, 0.5, ((1, 1, 8), (1.41, 0.5, 10))), 0.25, 0.3)
for k, t in enumerate(np.arange(T('marriage') + 0.25, TE('marriage') + 0.05, 0.075)): put(sfx, t, click(4200 - k * 40, 0.012), 0.06, 0.3)
put(sfx, TE('marriage') + 0.1, pop(300, 1300, 0.05), 0.35, 0.2); put(sfx, TE('marriage') + 0.15, splash(0.25), 0.08, 0.2)
# night, the fog, taken
crickets(T('night2') - 0.2, T('everywhere') + 0.6, 0.05)
put(sfx, T('everywhere') - 0.6, rumble(3.8, 25, 140), 0.55)
put(sfx, T('everywhere') - 0.4, whoosh(2.5, 150, 1200, 0.5), 0.22)
put(sfx, T('takehim') - 0.2, whoosh(1.3, 300, 6000, 0.7), 0.35)
for k in range(6): put(sfx, T('takehim') + 0.1 + k * 0.12, bell(mtof(81 + [0, 3, 7, 10, 12, 15][k]), 0.7), 0.06, -0.4 + 0.16 * k)
put(sfx, T('takeyou') + 0.2, whoosh(0.85, 300, 8000, 0.85), 0.42)
# Baker Street: YOU coughs, Holmes throws the back door open
for t, a in CUE['youCough']: put(sfx, t - 0.03, cough(a, 350, 3200, 210), 0.14 + 0.22 * a, 0.2)
put(sfx, DOOR, creak(0.45), 0.22, 0.3); put(sfx, DOOR + 0.32, thump(70, 0.25), 0.3, 0.4)
put(sfx, DOOR + 0.3, band(noise(2.2), 200, 2500) * np.minimum(1, tt(2.2) / 0.3) * np.exp(-tt(2.2) * 1.4), 0.1, 0.3)   # outside air
# the yard builds itself as he conducts: a wave of wooden clacks out from the door, and a whoosh with it
pops = [107.14 + 0.83 * (k / 59) ** 0.8 for k in range(60)]        # film.js yardPops: 252 pieces between 107.14 and 107.97
for k, t in enumerate(pops):
    put(sfx, t + rng.uniform(-0.008, 0.008), mix_(pop(rng.uniform(700, 1300), 260, 0.05), click(rng.uniform(1800, 3000), 0.02) * 0.5), 0.13, rng.uniform(-0.7, 0.7))
put(sfx, 106.95, whoosh(1.2, 300, 5000, 0.4), 0.2)
put(sfx, 108.0, sparkle(), 0.16, 0.3)
footsteps(107.3, 108.7, 0.2, 0.18)                                  # YOU running out onto the grass
# he fills the tent with houseplants: rising leafy bloops (film.js: PLANTS0 + i * 0.075, then the outside ones)
for i in range(9): put(sfx, PLANTS0 + i * 0.075, mix_(pop(500 + 90 * i, 900 + 140 * i, 0.08), rustle(0.12) * 0.25), 0.22, -0.3 + 0.07 * i)
for i in range(5): put(sfx, 111.55 + i * 0.09, pop(700 + 110 * i, 1300 + 120 * i, 0.07), 0.16, 0.4 - 0.2 * i)
put(sfx, 110.85, rustle(0.7), 0.08, 0.0)                            # YOU shuffles in on the seat
put(sfx, T('cleanair') + 0.05, band(noise(1.6), 300, 2400) * np.sin(np.pi * tt(1.6) / 1.6) ** 2, 0.08)   # a long breath in
# the fog comes back: a rumble under the crane, the lift up through the smoke, and the ring drawing in (into the opening)
put(sfx, T('comesback') - 0.2, rumble(DUR + 1.5 - T('comesback'), 25, 140), 0.5)
put(sfx, 113.9, whoosh(2.6, 200, 3200, 0.55), 0.3)
put(sfx, DUR - 2.4, whoosh(2.6, 150, 1400, 0.95), 0.26)

# ------------------------------------------------------------------ duck the music under the voice, write
with wave.open(os.path.join(HERE, 'narration.wav')) as w:
    vsr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
hop = vsr // 100
rms = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same'))[::hop]          # 10 ms frames
sm = np.zeros_like(rms); a_att, a_rel = 1 - np.exp(-1 / 3), 1 - np.exp(-1 / 30)
for i in range(1, len(rms)):
    sm[i] = sm[i - 1] + (a_att if rms[i] > sm[i - 1] else a_rel) * (rms[i] - sm[i - 1])
duck = 1 - 0.55 * np.clip(sm / (np.percentile(rms[rms > 0.01], 60) + 1e-9), 0, 1)
duck = np.interp(np.arange(music.shape[1]) / SR, np.arange(len(duck)) / 100, duck)

bed = music * 0.3 * duck + sfx * 0.7
bed[:, :bed.shape[1] - N] += bed[:, N:]; bed = bed[:, :N]          # fold the tail onto the start: the loop has no seam
peak = np.abs(bed).max(); bed *= min(1, 0.6 / peak)
pcm = (np.clip(bed, -1, 1).T * 32767).astype(np.int16)
with wave.open(os.path.join(HERE, 'bed.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f'bed.wav: {DUR:.1f}s, music peak {np.abs(music).max():.2f}, sfx peak {np.abs(sfx).max():.2f}, mix peak {peak:.2f}')
