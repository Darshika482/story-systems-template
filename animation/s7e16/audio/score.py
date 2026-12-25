#!/usr/bin/env python3
"""The Only Witness, case 16 (Three Doors): music and sound.    python3 s7e16/audio/score.py  ->  s7e16/audio/bed.wav

C minor, politely. Three notes for three doors, all the same length and all the same weight; a tall clock at the end of the hall; hooves on marble.
Behind the door the music holds its breath. Number three has dinner music, and it stops when the goat stops. Nothing in here knows the answer.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
B0, CW, CS, CN, CD, CK, CO, CO2, CG, CM, CQ, CTA0, E0, E1, TAIL = C['CUTS']; C0, C1 = C['COUNT']; LOOKUP, AGAIN, LATCH, GLOVE = C['LOOKUP'], C['AGAIN'], C['LATCH'], C['GLOVE'][0]
W_ = lambda t: t if t >= 0 else t + DUR
P = DUR / 80                                                                                             # the clock goes round with the film: eighty half-seconds, and no seam
def clock(t0, t1, g=0.02, pan=0.35):
    for k in range(80):
        if t0 <= k * P < t1: put(sfx, k * P, norm(mix_(wood(560 if k % 2 else 690), click(1250 if k % 2 else 1500, 0.014) * 0.35)), g, pan)
DOORS = (60, 63, 67)
def three(t_, g=0.034, step=0.27, d=2.0, end=None): [put(music, W_(t_ + i * step), vibe(mtof(m), d), g, (-0.35, 0.0, 0.35)[i]) for i, m in enumerate(DOORS)]; end and put(music, W_(t_ + 3 * step), vibe(mtof(end), d), g * 0.9, 0.0)
def hoof(k=1.0): return norm(mix_(wood(rng.uniform(820, 960) * k), click(rng.uniform(1500, 1900) * k, 0.016) * 0.4, thump(190 * k, 0.05) * 0.5))
def leather(d=0.55):                                                                                     # a glove taking hold of something: a dozen small dry creaks, closer and closer
    x = np.zeros(int((d + 0.1) * SR)); u = 0.0
    for i in range(13):
        c = band(noise(0.03), 260, 1500) * env(0.03, 0.004, curve=5); a = int(u * SR); x[a:a + len(c)] += c[:len(x) - a] * (0.4 + 0.6 * np.sin(np.pi * (i + 1) / 14)); u += d / 13 * (1.5 - 1.0 * i / 12)
    return norm(x)
def bleat(d=0.62):                                                                                       # one remark, from the next room
    t = tt(d); f = 372 * (1 + 0.05 * np.sin(np.pi * t / d) - 0.1 * (t / d) ** 2) * (1 + 0.012 * np.sin(2 * np.pi * 8.7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR; x = np.zeros_like(t)
    for k in range(1, 12):
        fk = 372 * k; x += np.sin(k * ph + 0.4 * k) * (1.0 * np.exp(-((fk - 760) / 330) ** 2) + 0.55 * np.exp(-((fk - 1750) / 420) ** 2) + 0.16 * np.exp(-((fk - 2900) / 500) ** 2) + 0.05 / k)
    q = 0.5 + 0.5 * np.sin(2 * np.pi * 8.7 * t - 1.2); return norm(band(x, 260, 2600) * (0.34 + 0.66 * q ** 1.4) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.22) ** 1.3)
def chew_(t_, g=0.02, pan=0.0, lo=380, hi=1700): put(sfx, t_, norm(band(noise(0.13), lo, hi) * np.sin(np.pi * tt(0.13) / 0.13) ** 1.6), g, pan); put(sfx, t_ + 0.17, norm(band(noise(0.08), lo * 0.8, hi * 0.7) * np.sin(np.pi * tt(0.08) / 0.08) ** 2), g * 0.5, pan)

# a corridor, three doors, a clock
hold(W_(TAIL - DUR), CS + 0.05, (36, 43, 51), 0.044, 0.25, 0.25, 0.2); three(0.1, 0.034, 0.27, 2.0, 71); bass(WD('pick', 'door') + 0.02, 36, 0.1, 1.1); clock(0.0, CS - 0.05)
hit(WD('one', 'killer') + 0.02, (24, 36, 47), 0.026, 0.09); [note(WD('one', 'goats') + 0.1 + 0.15 * i, 60, 0.034, 0.9, (-0.25, 0.25)[i]) for i in (0, 1)]; bass(WD('one', 'chance') + 0.02, 36, 0.09, 0.9)
note(TE('goats') + 0.03, 66, 0.028, 1.3)
# the stairs: a procession of one butler and eight hooves
hold(CS, CN + 0.1, (36, 48, 55), 0.034, 0.3, 0.5, 0.0)
for i, t_ in enumerate((6.083, 7.003, 7.923)): step_(t_, 0.045, 0.1); bass(t_, (36, 43, 36)[i], 0.085, 0.95); put(music, t_ + 0.46, vibe(mtof((67, 68, 67)[i]), 1.3), 0.024, 0.3)
for t_, g_, k_ in C['HOOF']:
    x = hoof(1.0 if g_ == 0 else 0.86); g = 0.034 * k_ * rng.uniform(0.85, 1.1); pan = -0.45 if g_ == 0 else -0.2; put(sfx, t_, x, g, pan); put(sfx, t_ + 0.11, x, g * 0.16, 0.4)
# number one, out loud
put(sfx, C['DOORPAT'], norm(mix_(thump(125, 0.12), wood(300) * 0.35)), 0.1, -0.2); hold(CN, T('quiet') + 0.05, (36, 43, 51), 0.032, 0.12, 0.35, 0.0); bass(CN + 0.03, 36, 0.09, 1.0); clock(CN, CD - 0.2)
# the other side of a door. Everything stops but the heart
hold(CD, CK + 0.02, (24, 36), 0.034, 0.12, 0.1, 0.0); heart(CD + 0.08, 0.12); heart(CD + 0.98, 0.13); put(sfx, TE('hear') + 0.02, norm(band(noise(0.34), 240, 900) * np.sin(np.pi * tt(0.34) / 0.34) ** 2), 0.014, 0.05); put(sfx, GLOVE + 0.03, leather(), 0.042, 0.05)
# a word was given
hold(CK, CO2 + 0.1, (36, 43, 51), 0.034, 0.2, 0.3, 0.2); clock(CK, LATCH - 0.15); bass(CK + 0.04, 36, 0.09, 1.0); three(WD('word', 'sir') + 0.06, 0.022, 0.24, 1.5); bass(CO + 0.03, 43, 0.08, 0.9); bass(WD('open', 'others') + 0.02, 41, 0.075, 0.8)
for i, t_ in enumerate(C['STEPS']): step_(t_, 0.05, (0.15, 0.4, 0.55)[i])
hold(CO2, LATCH - 0.02, (36, 48, 54), 0.034, 0.12, 0.1, 0.4); put(sfx, LATCH, latch(), 0.08, 0.5); put(sfx, C['OPEN'][0] + 0.03, rumble(0.5, 50, 190), 0.035, 0.5); put(sfx, C['OPEN'][0] + 0.3, bleat(), 0.03, 0.5)
# dinner music. It waits for the goat
MIN = (60, 67, 63, 67, 60, 67, 63, 68, 60, 67, 63, 67); TQ = 0.17
def dinner(t0, t1, k0=0, g=0.03):
    k = 0
    while t0 + k * TQ < t1 - 0.05: put(music, t0 + k * TQ, pluck(mtof(MIN[(k + k0) % 12] + 12), 0.6, 0.3), g * (1.15 if (k + k0) % 6 == 0 else 0.8), 0.25); k += 1
    return k0 + k
n = dinner(C['OPEN'][0] + 0.12, LOOKUP, 0, 0.026); hold(C['OPEN'][0] + 0.1, LOOKUP + 0.05, (48, 55, 63), 0.022, 0.3, 0.05); chew_(CG + 0.1, 0.02)
dinner(AGAIN + 0.06, CM + 0.12, n, 0.026); hold(AGAIN, CM + 0.2, (48, 55, 63), 0.022, 0.1, 0.2); [chew_(AGAIN + 0.05 + 0.37 * i, 0.02) for i in (0, 1)]
# two doors left, and a gentleman who has thought about it
hold(CM, CQ + 0.08, (36, 43, 51), 0.034, 0.12, 0.2, 0.0); clock(CM, C0 - 0.3); bass(CM + 0.04, 36, 0.09, 0.9); [note(WD('nodiff', 'left') + 0.32 + 0.16 * i, 63, 0.03, 0.9, (-0.3, 0.3)[i]) for i in (0, 1)]; bass(WD('nodiff', 'no') + 0.02, 43, 0.075, 0.9)
# stay, or switch. The same note for both
hold(CQ, C0 + 0.05, (36, 48, 54), 0.036, 0.08, 0.2, 0.4); numbers(0, 0.055, (67, 67)); countdown(36, 0.95, 0.2); three(C0 + 1.55, 0.02, 0.5, 1.7)
comment_(E0 - 0.05, 36, 0.75); signs()
# a hat, slowly
hold(E0, E1 + 0.05, (36, 43, 51), 0.03, 0.2, 0.2, 0.0); clock(E0, 40.0); [chew_(E0 + 0.1 + 0.4 * i, 0.017, -0.25, 300, 1100) for i in range(6)]; note(TE('hat') + 0.04, 66, 0.03, 1.4)
hold(E1, TAIL + 0.05, (36, 43, 51), 0.036, 0.2, 0.2, 0.2); bass(E1 + 0.05, 36, 0.09, 1.0); note(WD('last', 'chance') + 0.02, 59, 0.034, 1.4)
finish()
