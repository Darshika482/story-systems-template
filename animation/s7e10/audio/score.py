#!/usr/bin/env python3
"""The Only Witness, case 10 (The Goldfish): music and sound.    python3 s7e10/audio/score.py  ->  s7e10/audio/bed.wav

A court in D minor: a harpsichord with a very straight back, and one low reed that has seen it all before. When the witness is asked to speak up
the orchestra stops, because it would be rude not to. Inside the bowl it is the same tune, slower, through water. All five of them get one chord
each, equally loud. The music has noticed nothing.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
S1, S2, B0, B1, W0, M0, Q0, EV, NV, DASH, UP, TF, PD, LC, CTA0, E0, TAIL, C0 = (C[k] for k in ('S1', 'S2', 'B0', 'B1', 'W0', 'M0', 'Q0', 'EV', 'N', 'DASH', 'UP', 'TF', 'PD', 'LC', 'CTA0', 'E0', 'TAIL', 'C0'))
PI2 = 2 * np.pi

# ------------------------------------------------------------ the players
def reed(f, d=0.4):                                                  # a bassoon, or something that went to school with one. Round: nothing above 1.5 kHz
    d += 0.09; t = tt(d); vib = 1 + 0.0028 * np.sin(PI2 * 5.0 * t) * np.clip((t - 0.16) / 0.25, 0, 1); ph = PI2 * f * np.cumsum(vib) / SR; x = np.zeros(len(t))
    for n in range(1, 13):
        if n * f > 1500: break
        x += np.sin(n * ph + 0.4 * n * n) * (0.34 / n ** 0.5 + np.exp(-((n * f - 440) / 250) ** 2))
    e = np.minimum(1, t / 0.028) * (0.72 + 0.28 * np.exp(-t * 7)) * np.clip((d - t) / 0.085, 0, 1) ** 1.4
    return norm(x) * e
def harp(f, d=0.9):                                                  # a harpsichord with felt in it. A quill, a string, and no hurry
    t = tt(d); x = np.zeros(len(t))
    for k, a in ((1, 1.0), (2, 0.5)):
        for n in range(1, 16):
            h = n * k * f
            if h > 4200: break
            x += a * np.sin(PI2 * h * t * (1 + 0.00012 * n * n)) * abs(np.sin(np.pi * n * 0.17)) / n ** 0.75 * np.exp(-t * (2.6 + 0.62 * n))
    x *= np.minimum(1, t / 0.0022) * np.clip((d - t) / 0.06, 0, 1); return norm(x)
def blub(f0=300, f1=760, d=0.085, c=1.5):                            # one bubble
    t = tt(d); u = t / d; f = f0 + (f1 - f0) * u ** c; return norm(np.sin(PI2 * np.cumsum(f) / SR) * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.7 * np.exp(-1.5 * u))
def H(t_, ms, g=0.05, d=0.9, roll_=0.014, pan=0.12): [put(music, t_ + i * roll_, harp(mtof(m), d), g / len(ms) ** 0.5, pan + 0.08 * i) for i, m in enumerate(ms)]
def R(t_, m, d=0.3, g=0.075, pan=-0.14): put(music, t_, reed(mtof(m), d), g, pan)
def quill(t0, t1, g=0.022, pan=-0.25):                               # strokes, not hiss: short, low, and with a rest between the words
    t_, i = t0, 0
    while t_ < t1 - 0.1:
        d = rng.uniform(0.05, 0.1); x = band(noise(d), 700, 2300) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 1.3; put(sfx, t_, norm(x), g * rng.uniform(0.55, 1), pan); i += 1; t_ += d + (0.13 if i % 5 == 0 else rng.uniform(0.012, 0.035))
def swish_(t_, g=0.05, d=0.3, lo=60, hi=420, pan=0.0): put(sfx, t_, norm(band(noise(d), lo, hi) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 1.6), g, pan)      # water, moved by a fin

# ------------------------------------------------------------ all rise
hold(TAIL, S1 + 0.05, (38, 45, 53), 0.036, 0.22, 0.25); bass(0.03, 38, 0.13, 1.3); H(0.03, (50, 57, 62), 0.07, 1.2); H(0.42, (64,), 0.042, 0.5); H(0.5, (65,), 0.046, 0.5); H(0.86, (57, 61, 69), 0.066, 1.2); R(0.44, 38, 0.1, 0.06); R(0.52, 40, 0.1, 0.06); R(0.88, 33, 0.42, 0.07)
swish_(0.06, 0.07, 0.42); put(sfx, 0.7, blub(420, 900, 0.06), 0.022, 0.3)
H(WD('fish', 'witness') + 0.02, (62, 65), 0.04, 0.9); H(WD('fish', 'goldfish') + 0.03, (58, 62, 67), 0.045, 1.0); R(WD('fish', 'goldfish') + 0.03, 31, 0.3, 0.05); R(TE('fish') - 0.02, 33, 0.16, 0.055)
# the witness will speak up
bass(S1 + 0.02, 38, 0.12, 1.0); H(S1 + 0.02, (50, 57, 62, 65), 0.06, 1.1); [R(S1 + 0.02 + 0.3 * i, m, 0.15, 0.052) for i, m in enumerate((38, 37, 38, 41, 40, 38))]
# (and everybody waits)
put(sfx, B0 - 0.02, blub(210, 400, 0.13, 1.2), 0.085, 0.0); put(sfx, B1, blub(560, 1500, 0.055, 1.8), 0.11, 0.05); put(sfx, B1 + 0.002, click(1500, 0.012), 0.02, 0.05)
# write that down
bass(W0 + 0.02, 33, 0.12, 0.9); H(W0 + 0.02, (57, 61, 64), 0.055, 1.0); R(TE('write') - 0.04, 33, 0.13, 0.07); R(TE('write') + 0.15, 38, 0.3, 0.075); quill(T('write') + 0.14, M0 - 0.04)
# the objection
bass(M0 + 0.01, 38, 0.1, 0.8); st = 0.2; run = (50, 57, 53, 57, 52, 58, 55, 58, 50, 57, 53, 57, 49, 57, 52, 57)
[H(M0 + 0.02 + st * i, (m,), 0.03 if i % 4 else 0.041, 0.42) for i, m in enumerate(run) if M0 + st * i < Q0 - 0.28]; [R(M0 + 0.02 + st * 4 * i, m, 0.14, 0.044) for i, m in enumerate((38, 36, 34, 33))]
# already leaving
bass(Q0 + 0.02, 34, 0.12, 0.9); H(Q0 + 0.02, (53, 58, 62), 0.052, 1.0); put(sfx, Q0 + 0.02, latch(), 0.05, 0.3); R(WD('quick', 'quick') + 0.02, 33, 0.12, 0.062); R(WD('quick', 'quick') + 0.25, 38, 0.2, 0.066); [step_(TE('quick') + 0.02 + 0.24 * i, 0.045, 0.2) for i in range(2)]
# the library, at night
hold(EV, NV[0] + 0.12, (38, 45, 53, 57), 0.05, 0.25, 0.2); bass(EV + 0.02, 26 + 12, 0.12, 1.5); [put(music, EV + 0.06 + 0.31 * i, vibe(mtof(m), 1.7), 0.02, 0.3 - 0.14 * i) for i, m in enumerate((69, 74, 77, 76, 72))]

# ------------------------------------------------------------ under the water. Everything goes through one door that only lets the low part in
wet = np.zeros_like(music)
for i, (n, m) in enumerate(zip(NV, (38, 40, 41, 43, 45))):
    put(wet, n + 0.03, felt(mtof(m + 12), 1.5), 0.074, -0.2 + 0.1 * i); put(wet, n + 0.05, felt(mtof(m + 19), 1.4), 0.042, 0.2 - 0.1 * i); put(wet, n + 0.03, upright(mtof(m), 1.0), 0.084)
    put(wet, n + 0.42, vibe(mtof(m + 24), 1.1), 0.035, 0.1)
for c in (0, 1): music[c] += band(wet[c], 40, 620)
t = tt(TF - NV[0] + 0.5); deep = (np.sin(PI2 * np.cumsum(58 + 7 * np.sin(PI2 * 0.31 * t)) / SR) + 0.55 * np.sin(PI2 * np.cumsum(87 + 9 * np.sin(PI2 * 0.23 * t + 1)) / SR)) * (0.7 + 0.3 * np.sin(PI2 * 0.6 * t)) * np.minimum(1, t / 0.2) * np.clip((t[-1] - t) / 0.45, 0, 1); put(music, NV[0] - 0.02, norm(deep), 0.034)
put(sfx, NV[0] - 0.05, blub(330, 90, 0.24, 0.6), 0.1); swish_(NV[0] - 0.06, 0.1, 0.4, 50, 340); put(sfx, TF - 0.06, blub(110, 420, 0.16, 1.3), 0.075); swish_(TF - 0.1, 0.07, 0.3, 60, 420)
x = NV[0] + 0.3
while x < TF - 0.15:                                                  # small ones, from the gravel
    f = rng.uniform(300, 620); put(sfx, x, band(blub(f, f * 1.9, rng.uniform(0.045, 0.075)), 80, 1200), rng.uniform(0.012, 0.022), rng.uniform(-0.6, 0.6)); x += rng.uniform(0.18, 0.42)
swish_(T('never1') + 0.1, 0.045, 0.5, 60, 300, -0.2); swish_(DASH, 0.06, 0.26, 60, 420, 0.2); [put(sfx, DASH + 0.05 + 0.05 * i, band(blub(330 + 60 * i, 700 + 90 * i, 0.06), 80, 1200), 0.02, 0.25) for i in range(5)]
swish_(T('never3') + 0.2, 0.045, 0.45, 60, 300, 0.0); [put(sfx, u, band(blub(380, 760, 0.07), 80, 1200), 0.022, -0.2) for u in UP]; put(sfx, T('never5') + 0.2, band(blub(260, 130, 0.5, 0.8), 60, 800), 0.03, -0.1)

# ------------------------------------------------------------ it is terrified of number two
bass(TF + 0.03, 38, 0.12, 0.8); H(TF + 0.03, (50, 57, 62, 65), 0.055, 0.9); [H(WD('terrified', 'it') + 0.02 + 0.2 * i, (m,), 0.027, 0.4) for i, m in enumerate((62, 61, 62, 65, 64, 62, 61, 57, 58))]; [R(TF + 0.03 + 0.4 * i, m, 0.14, 0.044) for i, m in enumerate((38, 37, 38, 34, 33))]
# a man of puddings
hold(PD, LC + 0.05, (34, 41, 50), 0.034, 0.2, 0.25); bass(PD + 0.02, 34, 0.11, 1.0); H(PD + 0.02, (53, 58, 62), 0.05, 1.1); [R(t_, m, d, 0.052) for t_, m, d in ((WD('puddings', 'puddings') + 0.02, 41, 0.15), (WD('puddings', 'puddings') + 0.22, 40, 0.15), (TE('puddings') + 0.02, 38, 0.42))]
# which one
hold(LC, C0 + 0.3, (38, 45, 53), 0.045, 0.25, 0.4); bass(LC + 0.02, 38, 0.12, 1.2); H(LC + 0.02, (50, 57, 62), 0.045, 1.2); numbers(0, 0.07, (62, 65, 69, 74, 77, 81))
countdown(38, 0.95, 0.4)
[put(sfx, C0 + d, blub(430, 900, 0.06), 0.014, -0.3) for d in (0.62, 1.1, 4.72)]
# the box, right and wrong
comment_(E0, 38, 0.62); signs(); H(T('comment') + 0.02, (50, 57, 62), 0.045, 1.0)
# who was the witness?
hold(E0, TAIL + 0.1, (34, 41, 50, 57), 0.04, 0.25, 0.25); bass(E0 + 0.02, 34, 0.1, 1.2); H(T('sorry') + 0.02, (53, 58), 0.036, 0.9); R(WD('sorry', 'who') - 0.12, 34, 0.14, 0.048); H(WD('sorry', 'witness') + 0.02, (57, 61, 64), 0.042, 1.0); R(WD('sorry', 'witness') + 0.02, 33, 0.3, 0.05)
finish()
