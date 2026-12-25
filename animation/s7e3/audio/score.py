#!/usr/bin/env python3
"""The Only Witness, case 3 (The Mime): music and sound.    python3 s7e3/audio/score.py  ->  s7e3/audio/bed.wav

An empty theatre in E minor. The mime makes no sound at all, so everything he touches does: a palm on the glass, a bolt going home, a mallet.
Every wrong guess of Watson's gets the tune a semitone out; every right one of Holmes's puts it straight, a step lower and darker each time.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
CB, CC, M1, R1, D1, M2, R2, D2, M3, R3, D3, M4, N0, N1, K1, K2, Q0, LC, CTA0, E0, TAIL, C0, PULL, SHOT, CHOP, MUR, DUST, SHH, SWING = (C[k] for k in ('CB', 'CC', 'M1', 'R1', 'D1', 'M2', 'R2', 'D2', 'M3', 'R3', 'D3', 'M4', 'N0', 'N1', 'K1', 'K2', 'Q0', 'LC', 'CTA0', 'E0', 'TAIL', 'C0', 'PULL', 'SHOT', 'CHOP', 'MUR', 'DUST', 'SHH', 'SWING'))
W_ = lambda t: t if t >= 0 else t + DUR
def palm(t_, g=0.1, pan=0.0): put(sfx, t_, mix_(thump(210, 0.05), thump(96, 0.09) * 0.8), g, pan); put(sfx, t_ + 0.004, norm(band(noise(0.05), 900, 2400) * env(0.05, 0.008, curve=6)), g * 0.22, pan)
def wrong(t_, m, g=0.06): note(t_, m + 1, g, 1.2); note(t_, m - 12, g * 0.7, 1.2)
def right(t_, ms, g=0.06): [note(t_ + 0.03 * i, m, g * (1 - 0.12 * i), 2.6) for i, m in enumerate(ms)]; bass(t_, ms[0] - 12, 0.13, 1.4)
def draw(t0, t1, m, g=0.035): [note(t0 + (t1 - t0) * i / 6, m + d, g, 1.3, -0.4 + 0.13 * i) for i, d in enumerate((0, 7, 12, 14, 19, 24, 26))]
# one light, one man, no sound
hold(W_(TAIL - DUR), CB + 0.15, (40, 47, 55), 0.045, 0.3, 0.3); [put(music, W_(TAIL - DUR + 0.05), vibe(mtof(m), 2.6), 0.026) for m in (64, 67, 71, 78)]; bass(0.3, 40, 0.12, 1.4); note(WD('only', 'murder') + 0.03, 66, 0.05)
wrong(WD('mime', 'mime') + 0.05, 63, 0.055); hold(CB, CC + 0.1, (40, 47), 0.035, 0.2, 0.2); note(T('tell') + 0.05, 59, 0.05); note(WD('tell', 'happened') + 0.02, 64, 0.055)
# one
walk(M1, R1 - 0.05, 40, 96, 0.8); [palm(t_, 0.13, p) for t_, p in ((M1 + 0.16, 0), (M1 + 0.5, 0.2), (M1 + 0.9, 0.35), (M1 + 1.3, 0.35))]
wrong(WD('windows', 'windows') + 0.03, 67); right(T('room') + 0.02, (52, 59, 64, 67), 0.055); draw(T('room') + 0.05, T('room') + 0.95, 64, 0.03)
# two
walk(M2, R2 - 0.05, 40, 96, 0.8); [put(sfx, t_ + 0.06, mix_(thump(140, 0.06), click(620, 0.03) * 0.5), 0.12, -0.2) for t_ in PULL]
wrong(WD('pint', 'pint') + 0.03, 66); right(T('locked') + 0.02, (50, 57, 62, 65), 0.055); put(sfx, SHOT + 0.06, bolt_clack(), 0.22, -0.15); put(sfx, SHOT + 0.08, thump(64, 0.28), 0.18, -0.1)
# three
walk(M3, R3 - 0.05, 40, 96, 0.8); [put(sfx, t_, mix_(thump(120, 0.1), thump(66, 0.2) * 0.7), 0.17) for t_ in CHOP]
wrong(WD('wood', 'chopping') + 0.03, 65); hold(D3, M4 + 0.1, (35, 41, 47, 54), 0.05, 0.1, 0.4, 0.5); put(sfx, MUR, mix_(thump(46, 0.7), thump(92, 0.22) * 0.7, impact(0.4) * 0.25), 0.34); right(MUR + 0.03, (47, 53, 59, 62), 0.05)
[put(sfx, t_, mix_(thump(260, 0.03), click(900, 0.012) * 0.4), 0.08) for t_ in DUST]; hold(M4, N0, (35, 47), 0.035, 0.2, 0.3); note(SHH, 78, 0.035, 2.2); heart(SHH + 0.05, 0.2)
# the magician! and he is so sure of it
walk(N0, K1 - 0.1, 40, 118, 0.9); numbers(0, 0.075, (64, 67, 71, 74, 76, 79)); put(sfx, SWING + 0.02, mix_(thump(88, 0.14), click(480, 0.05) * 0.6), 0.16, 0.25); wrong(WD('magic', 'number') + 0.04, 71, 0.055)
# the real door
put(sfx, K1, thump(50, 0.6), 0.16); hold(K1, LC + 0.1, (40, 46, 52), 0.05, 0.3, 0.3, 0.4); note(WD('inside', 'inside') + 0.03, 58, 0.055); put(sfx, K1 + 0.14, bolt_clack(), 0.09, 0.3); note(K2 + 0.05, 57, 0.055); note(K2 + 0.62, 54, 0.05); note(T('sowho') + 0.05, 52, 0.06); note(WD('sowho', 'killed') + 0.02, 59, 0.06, 1.8); heart(K2 + 0.2, 0.2)
countdown(40, 0.95, 0.45); 
comment_(T('say') - 0.15, 40, 0.8); signs(); wrong(WD('say', 'magician') + 0.02, 64, 0.045); right(WD('def', 'watson') + 0.04, (52, 59, 64), 0.045)
# but how can you be so sure?
hold(E0, TAIL + 0.05, (40, 47, 53), 0.04, 0.3, 0.2, 0.4); note(T('how') + 0.05, 65, 0.05); note(WD('how', 'sure') + 0.02, 70, 0.06, 1.8); palm(T('how') + 1.62, 0.1)
finish()
