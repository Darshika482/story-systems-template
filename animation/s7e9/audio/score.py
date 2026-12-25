#!/usr/bin/env python3
"""The Only Witness, case 9 (Nobody): music and sound.    python3 s7e9/audio/score.py  ->  s7e9/audio/bed.wav

A low, patient bass in E minor and a clock in a long corridor. Seven times a teaspoon rattles on a saucer and two soft steps go by from left to right.
The music takes no notice of it at all.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
PASS = C['PASS']; P1, P2, P3, P4, P5, P6, P7 = PASS
B0, S2, L2, PUF, R2, F0, Q0, H0, LC, CTA0, W9, H9, TAIL, C0 = (C[k] for k in ('B0', 'S2', 'L2', 'PUF', 'R2', 'F0', 'Q0', 'H0', 'LC', 'CTA0', 'W9', 'H9', 'TAIL', 'C0'))
E = 40
# somebody with a tray: china touching china, and two steps on a carpet. Quiet, the same every time
def spoon(f): return norm(mix_(bell(f, 0.16, ((1, 1, 20), (2.32, 0.32, 30), (3.9, 0.1, 42))), click(f * 0.5, 0.01) * 0.25))
def goes_by(p, g=1.0):
    for k, d in enumerate((-0.54, -0.45, -0.38, -0.27, -0.2, -0.11, -0.03, 0.06, 0.13, 0.22, 0.31, 0.4)):
        put(sfx, p + d + rng.uniform(-0.012, 0.012), spoon((2350, 2620, 2480)[k % 3] * rng.uniform(0.985, 1.015)), g * 0.021 * np.exp(-(d / 0.34) ** 2) * rng.uniform(0.6, 1.0), 0.8 * np.clip(d / 0.4, -1, 1))
    for d in (-0.25, 0.25): step_(p + d, 0.055 * g, 0.7 * d / 0.4)
for p in PASS: goes_by(p)
# a door, a doorman, a clock
hold(0.0, P1 + 0.12, (E, 47, 55), 0.045, 0.22, 0.35); bass(0.04, E, 0.13, 1.7); [note(t_, m, 0.056, 2.2, x) for t_, m, x in ((0.05, 64, -0.2), (0.42, 67, 0.0), (0.8, 71, 0.2))]
tick_tock(0.0, P1 + 0.05, 0.026, 1.0, (1900, 1500), 0.25); walk(TE('watch') + 0.16, P1 - 0.1, E, 84, 0.62, vb=False)
# the study: a fire, rain on the glass
def study(t0, t1): crackle(t0, t1, 0.036, 0.4); patter(t0, t1, 0.012, -0.5, 22, 800, 2300)
study(P1, P2); hold(P1, P2 + 0.1, (E, 47, 55), 0.032, 0.25, 0.3); note(TE('andyet') + 0.07, 62, 0.05); note(TE('andyet') + 0.27, 59, 0.045); walk(S2 + 0.05, P2 - 0.08, E, 96, 0.48)
# sixty feet up: four notes down, one for every twenty feet and one for luck
patter(P2, P3, 0.026, 0.0, 62, 700, 2600); wind(P2 - 0.02, P3 + 0.02, 0.022, 70, 330, 0.0, 0.25); hold(P2, P3 + 0.1, (42, 49, 52), 0.038, 0.25, 0.3, 0.35)
[note(WD('sixty', w) + 0.02, m, 0.047, 2.0, x) for w, m, x in (('sixty', 76, 0.25), ('feet', 71, 0.1), ('up', 64, -0.05), ('rain', 54, -0.2))]; walk(L2 + 0.05, P3 - 0.08, E, 96, 0.48)
# the roof: a low wind, a chimney with an opinion
wind(P3 - 0.02, P4 + 0.02, 0.042, 60, 320, 0.15, 0.25); hold(P3, P4 + 0.1, (43, 50, 59), 0.034, 0.25, 0.3); put(sfx, PUF, mix_(thump(56, 0.4), band(poof(0.6), 120, 700) * 0.5), 0.13, -0.2); note(TE('lit') + 0.07, 55, 0.055, 1.9); note(TE('lit') + 0.3, 52, 0.05, 1.9); walk(R2 + 0.05, P4 - 0.08, E, 96, 0.44)
# the study again, and a demonstration
study(P4, P5); hold(P4, P5 + 0.1, (E, 47, 55), 0.032, 0.25, 0.3); note(TE('back') + 0.04, 62, 0.048); think(F0 + 0.1, P5 - 0.3, E + 3, 0.036, 0.42, (12, 15, 19, 18, 19, 15))
# the doorman is quite sure
tick_tock(P5, P6 + 0.05, 0.026, 1.0, (1900, 1500), 0.25); hold(P5, P6 + 0.1, (42, 48, 57), 0.042, 0.25, 0.3, 0.4); bass(P5 + 0.04, 42, 0.11, 1.3); note(WD('think', 'who') + 0.03, 69, 0.05); note(WD('think', 'you') + 0.05, 66, 0.052, 2.2); note(TE('soul') + 0.05, 54, 0.05, 2.0)
# six people
walk(P6 + 0.05, H0 - 0.08, E, 108, 0.52); numbers(0, 0.06, (64,)); hold(H0, LC + 0.1, (E, 47, 55), 0.034, 0.25, 0.3); note(TE('heights') + 0.04, 62, 0.05); note(TE('heights') + 0.18, 55, 0.046)
numbers(1, 0.045, (64, 67, 71, 74, 76, 79)); bass(LC + 0.02, E, 0.08, 0.9); hold(LC, C0 + 0.1, (E, 47), 0.026, 0.2, 0.25)
countdown(E, 0.95, 0.36)
comment_(T('saw') - 0.15, E, 0.6); signs()
# and round again: the clock at the end is the clock at the beginning
hold(W9, H9 + 0.1, (E, 47, 55), 0.034, 0.25, 0.3); note(WD('saw', 'nobody') + 0.05, 59, 0.05); note(TE('saw') + 0.05, 62, 0.045)
hold(H9, DUR + 0.25, (42, 48, 57), 0.04, 0.3, 0.35, 0.4); note(T('again') + 0.04, 66, 0.05); note(WD('again', 'look') + 0.02, 69, 0.054, 1.8); tick_tock(DUR - 1.5, DUR - 0.05, 0.026, 1.0, (1900, 1500), 0.25)
finish()
