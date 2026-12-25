#!/usr/bin/env python3
"""The Only Witness, case 17 (The Lift): music and sound.    python3 s7e17/audio/score.py  ->  s7e17/audio/bed.wav

A hotel in D minor: a double bass, low strings, a vibraphone, and somebody playing the piano two rooms away. The arrow over the lift ticks past
each floor and a bell says it has arrived. The witness gets two bars of her own, on a trumpet with a mute in it. When the camera goes up through
the house there is one note for every floor, all of them the same length and the same loudness.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, CTA0, E0, E1, TAIL, C0, ARR = (C[k] for k in ('C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'CTA0', 'E0', 'E1', 'TAIL', 'C0', 'ARRIVE'))
TURN = WD('follow', 'me') - 0.24
def parlour(t_, ms, g=0.05, d=1.3, pan=0.55):                                                           # the piano in the lounge: what is left of it after two doors and a carpet
    for i, m in enumerate(ms): put(music, t_ + 0.011 * i, band(piano(mtof(m), d, 0.4), 220, 1300), g, pan)
def tune(t0, t1, k0=0, g=0.05, beat=0.5):                                                                # a slow foxtrot that nobody is dancing to
    BASS = ((50,), (57, 60, 65), (55,), (58, 62, 65), (48,), (58, 60, 64), (53,), (57, 60, 65)); TOP = (69, 0, 72, 74, 72, 0, 69, 67, 65, 0, 67, 70, 69, 0, 65, 0); k = 0
    while t0 + k * beat < t1 - 0.05:
        parlour(t0 + k * beat, BASS[(k + k0) % 8], g * 0.62, 0.9)
        for h in (0, 1):
            m = TOP[(2 * (k + k0) + h) % 16]
            if m and t0 + (k + 0.62 * h) * beat < t1 - 0.05: parlour(t0 + (k + 0.62 * h) * beat, (m,), g, 1.2)
        k += 1
def trumpet(m, d, scoop=0.6, fall=0.0):                                                                  # a trumpet with a mute in it, across the street
    t = tt(d); f = mtof(m) * 2 ** ((-scoop * np.exp(-t / 0.035) - fall * np.clip((t - d + 0.22) / 0.22, 0, 1) ** 2 + 0.16 * np.sin(2 * np.pi * 5.3 * t) * np.clip((t - 0.18) / 0.3, 0, 1)) / 12); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros_like(t)
    for h in range(1, 12):
        q = mtof(m) * h
        if q > 5200: break
        x += np.sin(h * ph + 0.3 * h) * (0.5 / h + 0.62 * np.exp(-((q - 1750) / 620) ** 2)) * np.minimum(1, t / (0.02 + 0.006 * h))
    return norm(x * np.minimum(1, (d - t) / 0.07) * (0.72 + 0.28 * np.exp(-t / 0.12)))
def motor(d, f0, f1, a, r):                                                                              # the winding gear in the roof: round and low, no hiss in it
    t = tt(d); f = np.interp(t, [0, a, d - r, d], [f0, f1, f1, f0]); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + 0.45 * np.sin(2 * ph + 0.5) + 0.16 * np.sin(3 * ph + 1.1)
    return norm(x * (1 + 0.12 * np.sin(2 * np.pi * 7.1 * t)) * np.clip(np.minimum(t / a, (d - t) / r), 0, 1))
def lattice(t0, d, g, pan=0.4, n=9):                                                                     # a brass gate folding itself up
    for i in range(n): put(sfx, t0 + d * (i / n) ** 0.8, norm(mix_(click(2100 + 160 * (i % 3), 0.02), bell(1480 + 90 * (i % 4), 0.09) * 0.5)), g * (0.55 + 0.45 * (i % 2)), pan)
def carpet(t_, g, pan=0.0): put(sfx, t_, thump(rng.uniform(92, 110), 0.09), g, pan)                      # boots on a stair carpet

# she has seen something, and somebody at the other end picks up a pencil
hold(TAIL, C2 - 0.05, (38, 45, 53), 0.046, 0.3, 0.2, 0.35); put(sfx, 0.03, latch(), 0.05, -0.45); bass(0.42, 38, 0.11, 1.1); note(0.44, 65, 0.028, 1.8, -0.2)
note(WD('first', 'he') + 0.02, 69, 0.03, 1.4, 0.2); hit(T('first', 0.86), (38, 45, 51, 57), 0.026, 0.09)
# the arrow comes down past two and past one, and there he is
put(sfx, C2, motor(0.62, 40, 66, 0.08, 0.3), 0.085); put(sfx, C2 + 0.072, tick(True), 0.12, 0.05); put(sfx, C2 + 0.219, tick(False), 0.12, -0.15); put(sfx, ARR - 0.02, thump(74, 0.2), 0.1)
put(sfx, ARR, chime(1318.5, 1.7), 0.1, 0.05); put(sfx, ARR + 0.004, chime(1975.5, 1.1), 0.028, -0.1)
put(sfx, C2 + 0.47, door_slide(0.4), 0.042); put(sfx, C2 + 0.9, thump(120, 0.09), 0.06); lattice(C2 + 0.56, 0.26, 0.016)
hold(ARR + 0.1, C3 + 0.05, (38, 45, 53), 0.036, 0.5, 0.2, 0.2); tune(ARR + 0.3, C4 + 0.1, 0, 0.085); hit(WD('going', 'sir') + 0.36, (38, 44, 50), 0.028, 0.1)
# "That depends how he lived."
hold(C3, C4 + 0.02, (38, 45, 52), 0.036, 0.2, 0.25, 0.3); note(WD('depends', 'he') + 0.02, 64, 0.03, 1.4); note(WD('depends', 'lived') + 0.02, 65, 0.036, 1.8); bass(WD('depends', 'lived') + 0.3, 38, 0.1, 0.9)
# Watson knows exactly what to do
walk(C4 + 0.03, C6 - 0.1, 38, 176, 0.56, (0, 3, 5, 7, 8, 7, 5, 3)); tune(C4 + 0.35, C5, 6, 0.045)
for i in range(3): carpet(TURN + 0.06 + 0.15 * i, 0.11 - 0.015 * i, -0.2 + 0.1 * i)
for i in range(4): carpet(C5 + 0.05 + i / 6, 0.1 + 0.014 * i, -0.15 + 0.1 * i)
# a door, a great deal of foam, one drip
put(sfx, C6 + 0.09, slam(), 0.14, -0.1); put(sfx, C6 + 0.3, thump(96, 0.22), 0.12, 0.3); hit(C6 + 0.1, (38, 45, 51, 56), 0.034, 0.1)
for t_, f0, p in ((10.16, 760, -0.3), (10.44, 980, 0.2), (10.92, 850, -0.1), (11.27, 1040, 0.35), (12.02, 800, -0.35), (12.95, 930, 0.3), (13.7, 780, -0.2)): put(sfx, t_, pop(f0, f0 * 1.7, 0.035), 0.012, p)
put(sfx, C7 + 0.17, drip(), 0.075, 0.25)
hold(C7 + 0.25, C8 + 0.05, (38, 50), 0.022, 0.6, 0.3, 0.1); bass(T('tuesday') + 0.02, 38, 0.075, 1.0); note(WD('tuesday', 'tuesday') + 0.02, 62, 0.034, 1.4, -0.2); note(TE('tuesday') + 0.06, 61, 0.034, 1.5, 0.2)
# the telephone again
put(sfx, C8 + 0.02, latch(), 0.05, 0.3); hold(C8, C9 + 0.02, (38, 45, 53), 0.036, 0.2, 0.12, 0.3); tune(C8 + 0.1, C9 - 0.1, 2, 0.07); note(WD('certain', 'certain') + 0.02, 64, 0.03, 1.2); note(TE('certain') + 0.03, 68, 0.034, 0.6)
# two bars of her own
for t_, ms, g in ((C9, (53, 60, 63, 67), 0.034), (C9 + 0.96, (51, 58, 62, 65), 0.03)): [put(music, t_ + 0.012 * i, vibe(mtof(m), 1.7), g, -0.4 + 0.27 * i) for i, m in enumerate(ms)]
for i, m in enumerate((41, 48, 39, 46)): bass(C9 + 0.01 + 0.48 * i, m, 0.095, 0.62)
for t_, m, d, g, s, fl in ((C9 + 0.0, 72, 0.13, 0.05, 0.3, 0), (C9 + 0.12, 75, 0.11, 0.05, 0.3, 0), (C9 + 0.23, 77, 0.95, 0.022, 0.9, 0), (TE('count') + 0.03, 80, 0.13, 0.07, 0.4, 0), (TE('count') + 0.17, 79, 0.12, 0.066, 0.3, 0), (TE('count') + 0.3, 77, 0.12, 0.064, 0.3, 0), (TE('count') + 0.42, 72, 0.5, 0.066, 0.9, 1.2)): put(music, t_, trumpet(m, d, s, fl), g, 0.3)
n_ = int(1.95 * SR); u_ = np.arange(n_) / n_; x_ = engine(1.95, 74, 58)[:n_] * np.exp(-((u_ - 0.5) / 0.24) ** 2); pan_ = -0.8 + 1.6 * u_; i_ = int(C9 * SR)
for ch, w in ((0, np.cos((pan_ + 1) * np.pi / 4)), (1, np.sin((pan_ + 1) * np.pi / 4))): sfx[ch, i_:i_ + n_] += norm(band(x_, 40, 420)) * w * 0.055
# one note for every floor
def when(y, r0=0.62, r1=9.66, s=0.13):                                                                   # the moment the eye of the camera is at this height, as film.js counts it
    u = np.linspace(0, 1, 4000); f = np.where(u < s, u * u / (2 * s), np.where(u > 1 - s, 1 - s - (1 - u) ** 2 / (2 * s), u - s / 2)) / (1 - s); return C10 + (C11 - C10) * float(np.interp((y - r0) / (r1 - r0), f, u))
put(sfx, C10, motor(C11 - C10 + 0.1, 38, 62, 0.45, 0.5), 0.042); hold(C10, C11 + 0.05, (38, 45), 0.028, 0.5, 0.2, 0.2); lattice(C10 + 0.02, 0.16, 0.014, 0.4, 5)
for i, m in enumerate((62, 65, 69, 72, 77)): put(music, when(2.12 * i + 1.0), vibe(mtof(m), 1.7), 0.034, -0.4 + 0.2 * i)
for i in range(1, 5): put(sfx, when(2.12 * i), tick(i % 2 == 0), 0.036, 0.1 if i % 2 else -0.1)
put(sfx, C11 - 0.04, thump(74, 0.2), 0.1)
# the whole house, with numbers on it
hold(C11, C['COUNT'][0] + 0.05, (38, 45, 53), 0.04, 0.06, 0.2, 0.4); numbers(0, 0.055, (62, 65, 69, 72, 74)); note(WD('sowho', 'who') + 0.02, 57, 0.03, 1.3); note(WD('sowho', 'lift') + 0.02, 56, 0.034, 1.3); countdown(38, 0.95, 0.45)
comment_(E0 - 0.05, 38, 0.8, 104); signs()
# he is very clean
hold(E0, E1 + 0.05, (38, 45, 53), 0.034, 0.2, 0.2, 0.3); tune(E0 + 0.05, E1, 0, 0.062); note(WD('clean', 'clean') + 0.02, 65, 0.034, 1.5); bass(TE('clean') + 0.03, 38, 0.085, 0.7)
for t_, f0, p in ((32.12, 820, 0.25), (33.05, 960, 0.3), (33.9, 780, 0.2)): put(sfx, t_, pop(f0, f0 * 1.7, 0.035), 0.012, p)
# and the telephone, once more
hold(E1, TAIL + 0.05, (38, 45, 52), 0.036, 0.2, 0.15, 0.35); put(sfx, E1 + 0.02, latch(), 0.035, 0.3); note(WD('which', 'madam') + 0.02, 64, 0.03, 1.2); note(WD('which', 'which') + 0.02, 68, 0.032, 1.0); note(WD('which', 'floor') + 0.03, 69, 0.036, 1.6)
finish()
