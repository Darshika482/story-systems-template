#!/usr/bin/env python3
"""The Only Witness, case 6 (The Blind Man): music and sound.    python3 s7e6/audio/score.py  ->  s7e6/audio/bed.wav

A hotel after midnight, in C minor, and as little of it as possible: this is the case you solve with your ears.
In the black there is only somebody walking from your left to your right, past your chair, with one shoe that creaks. Every step has a glass note in it, because every step draws a ring.
Five pairs of feet, one bass note each. Then the music stops, Watson takes two steps, and it is the same shoe.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
BLK, OPN, STEPS, C2, C3, C4, W0, WALKS, N0, K1, K2, G0, F0, M0, M1, O0, LC, CTA0, E0, TAIL, C0 = (C[k] for k in ('BLK', 'OPN', 'STEPS', 'C2', 'C3', 'C4', 'W0', 'WALKS', 'N0', 'K1', 'K2', 'G0', 'F0', 'M0', 'M1', 'O0', 'LC', 'CTA0', 'E0', 'TAIL', 'C0'))
W_ = lambda t: t if t >= 0 else t + DUR
def ring_(x, f, q):                                                 # a little body of leather and wood: the same knock, heard through three resonances
    n = int(0.05 * SR); t = np.arange(n) / SR; h = sum(a * np.sin(2 * np.pi * fk * t) * np.exp(-t / dk) for fk, dk, a in zip(f, q, (0.8, 1, 0.55))); return np.convolve(x, h)[:len(x)]
def shoe(d=0.27, seed=3, up=(36, 66)):                              # leather against leather: it sticks, it slips, thirty to sixty times a second. Woody and short, never a squeak
    r = np.random.default_rng(seed); n = int(d * SR); x = np.zeros(n); t_ = 0.004
    while t_ < d - 0.03: q = t_ / d; x[int(t_ * SR)] += (0.35 + 0.65 * np.sin(np.pi * min(1, q * 1.12)) ** 0.8) * r.uniform(0.75, 1.0); t_ += 1 / ((up[0] + (up[1] - up[0]) * np.sin(np.pi * 0.62 * q)) * r.uniform(0.94, 1.06))
    y = ring_(x, (430, 780, 1240), (0.0095, 0.0065, 0.004)); y = norm(band(y, 170, 2300)); return norm(np.tanh(3.2 * y) * np.minimum(1, tt(d)[:n] / 0.012) * np.minimum(1, (d - tt(d)[:n]) / 0.05))
CRK = shoe()                                                        # one shoe, one creak. The same one every time it is heard
def leather(t_, g, pan, hard=0.35, f=96): put(sfx, t_, norm(np.tanh(1.6 * norm(mix_(thump(f, 0.1), thump(f * 2.1, 0.06) * 0.8, thump(f * 4.2, 0.03) * 0.55, click(760, 0.014) * hard)))), g, pan); put(sfx, t_ + 0.085, thump(f * 1.35, 0.05), g * 0.42, pan)
def rain(t0, t1, g, pan=0.35): patter(t0, t1, g, pan, 13, 500, 1700)
def lit(t_, m, g, pan): put(music, t_ + 0.01, vibe(mtof(m), 2.0), g, pan)

# very close, and half in the dark
hold(W_(TAIL - DUR), BLK + 0.05, (36, 43, 51), 0.042, 0.3, 0.35); bass(0.3, 36, 0.11, 1.4); note(WD('close', 'eyes') + 0.04, 63, 0.05); rain(0, BLK, 0.012, 0.3)
# somebody walks past you, from the left to the right
put(sfx, BLK - 0.06, thump(44, 0.5), 0.13); hold(BLK, OPN + 0.3, (24, 36), 0.03, 0.8, 0.5); rain(BLK, OPN, 0.006, -0.2)
CAMX, CAMZ = 0.05, 2.35
for k, (t_, x, z, c) in enumerate(STEPS):
    d = max(0.62, np.hypot(x - CAMX, z - CAMZ)); pan = float(np.interp(k, (0, 7), (-0.92, 0.95))); g = min(0.32, 0.08 + 0.18 / d) * (1.75 - 0.22 * k if k < 4 else 1.0)
    leather(t_, g, pan); lit(t_, (60, 67, 63, 70, 67, 74, 72, 79)[k], 0.016 + 0.002 * k, pan)
    if c: put(sfx, t_ + 0.05, CRK, g * (0.62 if k < 4 else 0.86), pan)
# the lights come back, and nobody else has noticed a thing
hold(OPN - 0.05, C4 + 0.15, (36, 43, 48), 0.036, 0.5, 0.4); rain(OPN, W0, 0.008); tick_tock(OPN + 0.32, W0 - 0.1, 0.02, 2.0, (1500, 1200), -0.45)
note(WD('blind', 'blind') + 0.04, 63, 0.055); note(WD('deaf', 'deaf') + 0.04, 60, 0.055); bass(WD('deaf', 'deaf') + 0.04, 36, 0.1, 1.2); note(WD('creaked', 'shoes') + 0.03, 62, 0.05); note(WD('creaked', 'creaked') + 0.03, 59, 0.055, 1.9)
hold(C4, W0 + 0.1, (36, 42, 48), 0.036, 0.3, 0.25, 0.4); note(WD('walk', 'walk') + 0.03, 55, 0.055); note(WD('walk', 'please') + 0.03, 48, 0.055)
# five pairs of feet. One bass note each, and whatever they are wearing
FEET = {1: lambda t_, p: leather(t_, 0.19, p, 0.2, 88), 4: lambda t_, p: (put(sfx, t_, norm(mix_(thump(72, 0.14), click(980, 0.02) * 0.6)), 0.27, p), put(sfx, t_ + 0.035, mix_(chime(2350, 0.14), chime(3100, 0.1) * 0.5), 0.03, p)), 2: lambda t_, p: (put(sfx, t_, mix_(click(1750, 0.014), wood(1180) * 0.55), 0.17, p), put(sfx, t_ + 0.07, thump(210, 0.03), 0.06, p)), 5: lambda t_, p: (leather(t_, 0.13, p, 0.3, 128), put(sfx, t_ + 0.15, wood(540), 0.14, min(0.9, p + 0.2)))}
for i, w in enumerate(WALKS):
    bass(w['t'][0], (36, 39, 41, 42, 43)[i], 0.07, 0.62); [put(music, w['t'][0] + 0.44, vibe(mtof(m), 1.1), 0.02, 0.3) for m in ((63, 67), (65, 68), (63, 67), (62, 65), (60, 63))[i]]
    if w['n'] in FEET: [FEET[w['n']](t_, -0.3 + 0.5 * j) for j, t_ in enumerate(w['t'])]
hold(W0, N0 + 0.1, (24, 36), 0.03, 0.3, 0.3); rain(W0, N0, 0.006)
# nothing. Not one creak. And then the music leaves the room
rain(N0, G0, 0.005); note(WD('nothing', 'nothing') + 0.03, 67, 0.045); note(WD('nothing', 'creak') + 0.03, 72, 0.045)
for t_, p, g in ((K1, -0.22, 0.3), (K2, -0.14, 0.33)): leather(t_, g * 0.62, p); put(sfx, t_ + 0.05, CRK, g, p)
put(sfx, G0 + 0.02, boom(0.9), 0.2); notes(G0 + 0.02, (36, 43, 48, 54), 0.05, 2.2, 0.006)
put(sfx, F0 + 0.03, wood(400), 0.07, 0.25); note(WD('thats', "that's") + 0.02, 51, 0.05); note(WD('thats', 'him') + 0.02, 48, 0.065, 1.9); bass(WD('thats', 'him') + 0.02, 36, 0.13, 1.4)
# they are not mine
walk(M0 + 0.08, O0 - 0.12, 36, 116, 0.8); [put(sfx, M0 + d_, thump(150, 0.05), 0.07, p) for d_, p in ((0.32, -0.2), (0.52, 0.2))]
# of course you did
rain(O0, LC, 0.007); note(WD('ofcourse', 'did') + 0.03, 60, 0.05); hold(T('sowho') - 0.3, LC + 0.1, (36, 42, 48), 0.045, 0.25, 0.3, 0.4); note(T('sowho') + 0.03, 51, 0.055); note(WD('sowho', 'did') + 0.03, 54, 0.06, 1.8); heart(TE('sowho') - 0.02, 0.16)
numbers(0, 0.07, (60, 63, 67, 70, 72, 75)); countdown(36, 0.95, 0.45)
comment_(T('keep') - 0.12, 36, 0.8); signs(0.9); note(WD('keep', 'keep') + 0.03, 63, 0.04); note(WD('keep', 'shoes') + 0.03, 62, 0.045)
put(sfx, TE('keep') + 0.05, CRK, 0.14, 0.35)
# you are still not listening
hold(E0, TAIL + 0.05, (36, 43, 49), 0.04, 0.3, 0.2, 0.4); rain(E0, DUR, 0.011, 0.3); note(WD('still', 'still') + 0.03, 61, 0.05); note(WD('still', 'listening') + 0.03, 56, 0.055, 1.8); bass(WD('still', 'listening') + 0.03, 37, 0.09, 1.2)
finish()
