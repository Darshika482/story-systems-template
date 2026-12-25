#!/usr/bin/env python3
"""The Only Witness, case 2 (The Liar): music and sound.    python3 s7e2/audio/score.py  ->  s7e2/audio/bed.wav

A bass and a tired piano in a club that should have closed. C minor. Every time the witness lies the piano plays a note that is a semitone
wrong, and nobody puts it right. "There was only one killer" gets a wrong note as well: it is still hanging there when the film starts again.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
CA, CB, CC, CD, CE, CF, CG, L1, W1, L2, W2, L3, W3, TWO0, ST0, LC, CTA0, BG0, TAIL, C0, FALLS, DRIP, FLOP, YOU = (C[k] for k in ('CA', 'CB', 'CC', 'CD', 'CE', 'CF', 'CG', 'L1', 'W1', 'L2', 'W2', 'L3', 'W3', 'TWO0', 'ST0', 'LC', 'CTA0', 'BG0', 'TAIL', 'C0', 'FALLS', 'DRIP', 'FLOP', 'YOU'))
W_ = lambda t: t if t >= 0 else t + DUR
def flip(t_, g=0.07, pan=0.0): put(sfx, t_, norm(mix_(band(noise(0.1), 500, 2600) * env(0.1, 0.025, curve=5), np.concatenate([np.zeros(int(0.085 * SR)), click(1300, 0.02) * 0.7]))), g, pan)
def lie(t_, m, g=0.075): note(t_, m + 1, g, 1.5); note(t_, m - 12, g * 0.6, 1.5)                          # a semitone out
# the first line
hold(W_(TAIL - DUR), CA + 0.3, (36, 43, 51), 0.05, 0.25, 0.4); [put(music, W_(TAIL - DUR + 0.05), vibe(mtof(m), 2.6), 0.03) for m in (60, 63, 67, 70)]; bass(0.35, 36, 0.12, 1.2)
lie(WD('one', 'one') + 0.05, 67, 0.08); hold(TE('one') - 0.2, CA + 0.1, (55, 56), 0.022, 0.2, 0.2, 0.7)
# a bass, walking; it stops whenever he has been caught
walk(CA + 0.05, CB - 0.05, 36, 104, 0.9); note(WD('careful', 'everything') + 0.05, 63, 0.05); note(WD('careful', 'everything') + 0.05, 60, 0.04)
lie(WD('donot', 'not'), 63, 0.06); flip(FALLS, 0.08, 0.4); flip(FALLS + 0.34, 0.05, 0.5); flip(FALLS + 0.72, 0.035, 0.5)
walk(CC, CD - 0.05, 36, 104, 0.9); put(sfx, CD + 0.12, clink(2500), 0.03, -0.2); lie(WD('nodrop', 'drop'), 60, 0.06); put(sfx, DRIP + 0.3, drip(), 0.16, -0.2)
hit(CE - 0.02, (36, 48, 54, 63), 0.036, 0.1); walk(CE + 0.55, CF - 0.1, 36, 104, 0.8)
hold(CF, L1, (36, 43, 54), 0.04, 0.3, 0.3); lie(WD('insisted', 'insisted') + 0.02, 67, 0.05); put(sfx, FLOP + 0.23, mix_(thump(74, 0.24), thump(120, 0.1) * 0.5), 0.2, -0.5); [put(sfx, FLOP + 0.26 + 0.05 * i, click(1500 + 160 * (i % 3), 0.02), 0.025, -0.4) for i in range(5)]
# three questions, three answers, three cards on the table
numbers(0, 0.075, (60, 63, 67, 70, 72, 75))
for a, b, c, w, m, r in ((L1, W1, L2, ('woman', 'woman'), 63, 48), (L2, W2, L3, ('nohat', 'hat'), 65, 49), (L3, W3, CG, ('whisker', 'whisker'), 67, 50)):
    think(a + 0.05, b - 0.05, r, 0.045, 0.32); hold(a, c + 0.1, (36, 43), 0.035, 0.2, 0.2); lie(WD(*w) + 0.02, m); flip(b + 0.1, 0.07)
# thank you, case closed: the bass goes home, and Watson does not
hold(CG, TWO0 + 0.1, (36, 43, 51, 58), 0.045, 0.3, 0.3); note(T('perfect') + 0.02, 75, 0.05); note(WD('perfect', 'closed') + 0.02, 60, 0.05, 1.4); put(sfx, TE('perfect') + 0.02, thump(70, 0.2), 0.12)
walk(TWO0 + 0.05, ST0 - 0.05, 36, 104, 0.6); note(WD('nothing', 'nothing') + 0.03, 66, 0.05)
put(sfx, ST0, thump(52, 0.4), 0.16); hold(ST0, LC, (36, 42, 51), 0.045, 0.2, 0.2, 0.4); note(T('told') + 0.02, 48, 0.07, 1.4); notes(YOU + 0.12, (48, 55, 63, 71), 0.055, 2.0)
hold(LC, C['COUNT'][0], (36, 43, 54), 0.045, 0.1, 0.2, 0.4); bass(LC + 0.02, 36, 0.13, 1.2)
countdown(36, 0.95, 0.45)
comment_(T('always') - 0.15, 36, 0.8); signs()
# did he say one true thing? listen again
put(sfx, T('always') - 0.12, thump(52, 0.5), 0.12); hold(T('always') - 0.1, TAIL + 0.05, (36, 43, 54), 0.045, 0.4, 0.2, 0.4); note(T('begin') + 0.05, 63, 0.06); note(WD('begin', 'again') + 0.02, 68, 0.075, 1.8); note(WD('begin', 'again') + 0.02, 55, 0.05, 1.8)
finish()
