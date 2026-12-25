#!/usr/bin/env python3
"""The Only Witness, case 12 (The Mummy): music and sound.    python3 s7e12/audio/score.py  ->  s7e12/audio/bed.wav

D, with a flat second and a sharp third, on a double bass and a vibraphone: Egypt as heard from a basement in London. There is a watch in every
scene that has him in it. It ticks from the first second, it runs straight through the loop, and only the last line mentions it.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
CB, CC, CD, CE, CF, CG, CH, CI, CJ, CK, LC, CTA0, E0, TAIL, C0, LISTEN, SANDT, TICK = (C[k] for k in ('CB', 'CC', 'CD', 'CE', 'CF', 'CG', 'CH', 'CI', 'CJ', 'CK', 'LC', 'CTA0', 'E0', 'TAIL', 'C0', 'LISTEN', 'SANDT', 'TICK'))
W_ = lambda t: t if t >= 0 else t + DUR
SAND = (62, 63, 66, 63, 62, 57)                                                                          # the tune, such as it is
def tune(t_, ms=SAND, g=0.034, step=0.26, d=1.9): [put(music, W_(t_ + i * step), vibe(mtof(m), d), g * (1.12 if i == len(ms) - 1 else 1), -0.3 + 0.12 * i) for i, m in enumerate(ms)]
def stone(t_, d, g): x = rumble(d, 38, 190); put(sfx, t_, norm(x * (0.55 + 0.45 * np.sin(2 * np.pi * 7 * tt(d)[:len(x)]))), g, -0.1)
# the watch
for i in range(80):
    t_ = i * TICK; g = 0.0
    if t_ < CB or t_ >= TAIL - 0.02: g = 0.03
    elif CB <= t_ < CC or CD <= t_ < CE - 0.1 or CF <= t_ < CG or CH <= t_ < CI or CK <= t_ < LC: g = 0.017
    elif CC <= t_ < CD: g = 0.075
    elif CTA0 <= t_ < E0: g = 0.012
    elif E0 <= t_ < TAIL: g = 0.05
    if g: put(sfx, t_ + 0.004, tick(i % 2 == 0), g, 0.08)
# a lamp comes up on somebody who should not be here
put(sfx, 0.03, thump(92, 0.24), 0.05); hold(W_(TAIL - DUR), CB + 0.2, (38, 45, 51), 0.045, 0.25, 0.3, 0.3); tune(0.1, SAND[:4], 0.03, 0.22); hit(WD('mummy', 'last') + 0.02, (26, 38, 45, 54), 0.032, 0.12); bass(0.5, 38, 0.1, 1.0)
walk(CB + 0.05, CC - 0.06, 38, 104, 0.55); note(WD('thousand', 'three') + 0.02, 66, 0.04); note(WD('thousand', 'old') + 0.02, 62, 0.035)
put(sfx, CC, thump(58, 0.3), 0.1); hold(CC, CD + 0.05, (38, 44, 51), 0.034, 0.12, 0.25, 0.3); note(WD('watch', 'watch') + 0.03, 75, 0.042, 1.8); note(WD('watch', 'watch') + 0.05, 63, 0.036, 1.8)
think(CD + 0.05, CE - 0.1, 50, 0.04, 0.36); hold(CD, CE, (38, 45), 0.03, 0.2, 0.2)
# dinner for two: a small waltz, silver, a lot of laughing and one reply
for i, (r_, a, b) in enumerate([(43, 59, 62), (38, 57, 66), (43, 59, 62), (45, 61, 64), (38, 57, 62)]):
    t_ = CE + 0.04 + i * 0.66
    if t_ < CF - 0.35: bass(t_, r_, 0.085, 0.5); chord(t_ + 0.22, (a, b), 0.02, 0.3, 0.4); chord(t_ + 0.44, (a, b), 0.017, 0.3, 0.4)
put(sfx, CE + 0.12, clink(), 0.045, 0.2); put(sfx, CE + 0.62, clink(), 0.03, -0.3)
put(sfx, LISTEN - 0.06, creak(0.42), 0.05, -0.25); put(sfx, LISTEN + 0.33, mix_(thump(150, 0.09), wood(520) * 0.5), 0.1, -0.25); put(sfx, LISTEN + 0.42, clink(), 0.018, -0.2)
hit(WD('curse', 'curse') - 0.02, (26, 38, 44, 51), 0.045, 0.2); hold(CF, CG + 0.1, (38, 44, 51), 0.035, 0.1, 0.2, 0.5)
# the day it was opened
stone(CG - 0.18, 1.35, 0.085); put(sfx, CG + 0.86, boom(1.2), 0.13); hold(CG, CH + 0.05, (26, 38, 45, 50, 54), 0.038, 0.7, 0.35, 0.3); notes(CG + 0.7, (62, 66, 69, 74), 0.028, 2.0, 0.07); put(music, CG + 0.72, gong(73, 2.2), 0.034, 0.1)
for i in range(9): put(sfx, SANDT + 0.12 + 0.055 * i + 0.03 * rng.random(), click(900 + 700 * rng.random(), 0.01), 0.016, 0.05)
# he had help
hold(CH, CI + 0.05, (38, 45, 50), 0.034, 0.2, 0.25, 0.2); bass(CH + 0.05, 38, 0.1, 1.0); note(WD('everybody', 'watson') + 0.02, 57, 0.04, 1.4); note(WD('everybody', 'help') + 0.02, 63, 0.045, 1.8); bass(WD('everybody', 'help') + 0.02, 39, 0.08, 0.9)
walk(CI + 0.04, CJ - 0.1, 38, 112, 0.6); numbers(0, 0.03, (62,)); hit(WD('nurse', 'nurse') - 0.02, (38, 45, 51), 0.022, 0.05)
hold(CJ, CK + 0.05, (38, 45), 0.03, 0.15, 0.2); note(WD('neater', 'neater') + 0.03, 62, 0.042, 1.4); note(WD('neater', 'neater') + 0.03, 66, 0.036, 1.4)
hold(CK, LC + 0.05, (38, 44, 51), 0.036, 0.15, 0.15, 0.4); bass(CK + 0.05, 38, 0.1, 0.9)
# six people, sitting very straight
put(sfx, LC, thump(52, 0.4), 0.15); hold(LC, C['COUNT'][0] + 0.05, (38, 45, 51), 0.04, 0.05, 0.2, 0.4); numbers(1, 0.055, (62, 63, 66, 69, 70, 74)); countdown(38, 0.95, 0.45); tune(C0 + 1.05, SAND, 0.02, 0.62, 1.7)
comment_(E0 - 0.05, 38, 0.8); signs()
# and the end, with an ear on his waistcoat
hold(E0, TAIL + 0.05, (38, 44, 51), 0.032, 0.2, 0.2, 0.3); note(WD('ticking', 'ticking') + 0.03, 63, 0.04, 1.5)
finish()
