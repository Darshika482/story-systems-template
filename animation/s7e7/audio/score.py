#!/usr/bin/env python3
"""The Only Witness, case 7 (The Dead Man): music and sound.    python3 s7e7/audio/score.py  ->  s7e7/audio/bed.wav

A cold studio in G minor: felt piano, low strings, one drop of paint. The tune is five notes: up a third, up to the fifth, a step over, and back.
In Arles it is played upside down, every step up turned into the same step down, and it comes out in C major. That is all the music has to say about it.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
K1, P1, N1, B1, S1, V1, W1, H1, Q0, LC, C0, CTA0, E0, TAIL, TURN, LOOK = (C[k] for k in ('K1', 'P1', 'N1', 'B1', 'S1', 'V1', 'W1', 'H1', 'Q0', 'LC', 'C0', 'CTA0', 'E0', 'TAIL', 'TURN', 'LOOK'))
G0, UP, DOWN = 67, (0, 3, 7, 8, 7), (0, -3, -7, -8, -7)
def tune(ts, steps, base=G0, g=0.055, d=2.2): [note(t_, base + s, g, d, -0.22 + 0.11 * i) for i, (t_, s) in enumerate(zip(ts, steps))]
def frame_(t_, g=0.07, pan=0.1): put(sfx, t_, mix_(thump(170, 0.06), wood(420) * 0.45), g, pan)                       # a canvas, picked up or put down
# a man with his back to us, and the paint is still wet
hold(0.0, K1 + 0.12, (43, 50, 58), 0.045, 0.22, 0.3); bass(0.04, 31, 0.13, 1.8); tune((0.05, 0.34, 0.63), UP, g=0.062); put(sfx, 0.86, drip(), 0.04, -0.3)
tune((WD('painted', 'killer') + 0.03, TE('painted') - 0.06), UP[3:], g=0.052); hold(K1, P1 + 0.1, (43, 50), 0.034, 0.2, 0.25); put(sfx, K1, thump(52, 0.5), 0.13); note(TE('kind') + 0.03, 62, 0.05); note(TE('kind') + 0.15, 55, 0.045)
# Watson has solved it
frame_(P1 + 0.02); walk(P1 + 0.04, N1 - 0.05, 43, 112, 0.7); note(WD('patch', 'eyepatch') + 0.04, 74, 0.05); numbers(0, 0.075, (67, 70, 74, 75, 79, 82)); bass(N1 + 0.02, 43, 0.11, 0.9)
# the brother
hold(B1, S1 + 0.1, (42, 49, 52), 0.05, 0.25, 0.3, 0.4); note(T('brother') + 0.04, 61, 0.045); hit(TURN + 0.46, (30, 42, 49, 58), 0.055, 0.24); note(TURN + 0.5, 73, 0.05, 2.2)
frame_(S1 + 0.04, 0.06, 0.25); hold(S1, V1, (43, 50), 0.032, 0.25, 0.4); think(S1 + 0.1, V1 - 0.35, 43, 0.04, 0.42, (12, 15, 19, 20, 19, 15)); note(LOOK + 0.08, 79, 0.05, 1.8)
# Arles, and the same five notes the other way up
hold(V1, W1 + 0.12, (48, 55, 60, 64), 0.038, 0.3, 0.35); bass(V1 + 0.03, 36, 0.1, 1.2); tune([V1 + 0.03 + 0.36 * i for i in range(5)], DOWN, 79, 0.05, 2.4); [put(music, V1 + 0.05 + 0.36 * i, vibe(mtof(79 + s), 1.8), 0.017, 0.3 - 0.12 * i) for i, s in enumerate(DOWN)]
bass(T('paint') - 0.02, 41, 0.085, 1.0); tune([T('paint') + 0.02 + 0.3 * i for i in range(4)], (0, 4, 7, 12), 72, 0.036, 2.0)
# back in the dark
put(sfx, W1, thump(52, 0.5), 0.14); hold(W1, H1 + 0.1, (43, 50, 58), 0.036, 0.25, 0.3); tune((T('wrongear') + 0.02, WD('wrongear', 'the') + 0.02, WD('wrongear', 'ear') + 0.04), (0, 3, 6), g=0.045); hold(H1, Q0 + 0.1, (43, 50), 0.032, 0.2, 0.3); note(TE('saw') + 0.05, 74, 0.05, 2.4); note(TE('saw') + 0.3, 75, 0.045, 2.4)
# two, or five
hold(Q0, LC + 0.1, (42, 48, 57), 0.045, 0.25, 0.2, 0.4); bass(Q0 + 0.03, 42, 0.12, 1.2); note(WD('twofive', 'two') + 0.03, 66, 0.05); note(WD('twofive', 'five') + 0.03, 69, 0.05); numbers(1, 0.07, (74, 78))
countdown(43, 0.95, 0.36)
comment_(T('bet') - 0.15, 43, 0.62); signs(); tune((T('bet') + 0.04, WD('bet', 'bet') + 0.02, WD('bet', 'house') + 0.03), (0, 3, 6), g=0.048)
# and what do we actually know
hold(E0, DUR + 0.25, (42, 49, 52), 0.042, 0.3, 0.35, 0.4); note(T('know') + 0.05, 66, 0.05); note(WD('know', 'know') + 0.03, 69, 0.055, 1.8); put(sfx, TE('know') + 0.1, drip(), 0.03, -0.3)
finish()
