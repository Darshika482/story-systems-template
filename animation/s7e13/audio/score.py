#!/usr/bin/env python3
"""The Only Witness, case 13 (The Seance): music and sound.    python3 s7e13/audio/score.py  ->  s7e13/audio/bed.wav

A minor with a note missing from it, on a vibraphone and low strings. When Holmes pinches the candle the music goes out with it, and there is
nothing at all until the flash. The spirits knock on wood. After we have been down to the cellar the same knock has some pipe in it.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
CB, FL, CC, CD, CE, CF, CG, CH, CH2, CI, CJ, LC, CTA0, E0, E1, TAIL, C0, SNUFF = (C[k] for k in ('CB', 'FL', 'CC', 'CD', 'CE', 'CF', 'CG', 'CH', 'CH2', 'CI', 'CJ', 'LC', 'CTA0', 'E0', 'E1', 'TAIL', 'C0', 'SNUFF')); KN = C['KN']
W_ = lambda t: t if t >= 0 else t + DUR
RING = (57, 60, 63, 62, 57, 56)                                                                          # round the table, and one step short
def tune(t_, ms=RING, g=0.034, step=0.3, d=2.0): [put(music, W_(t_ + i * step), vibe(mtof(m), d), g * (1.1 if i == len(ms) - 1 else 1), -0.35 + 0.14 * i) for i, m in enumerate(ms)]
def spirit(t_, g=0.3, pipe=0.0):                                                                         # one knock from under the table
    x = norm(mix_(thump(118, 0.22), wood(430) * 0.55, wood(690) * 0.25)); put(sfx, t_, x, g, 0.05); put(sfx, t_ + 0.004, boom(0.7, 70, 40), g * 0.34)
    for i, k in enumerate((0.3, 0.13, 0.05)): put(sfx, t_ + 0.13 * (i + 1), x, g * k, (-0.4, 0.4, -0.2)[i])   # and the room answering it
    if pipe: put(sfx, t_, clang(210), pipe, 0.1)
# seven people round a table, and a man at the end of it with a knife in his back
hold(W_(TAIL - DUR), SNUFF - 0.02, (33, 45, 51), 0.045, 0.25, 0.04, 0.3); tune(0.08, RING[:5], 0.03, 0.27); bass(0.5, 33, 0.1, 1.1); hit(WD('nobody', 'hands') + 0.02, (33, 45, 51, 60), 0.028, 0.09); note(WD('nobody', 'done') + 0.02, 63, 0.03, 1.5)
tick_tock(0.0, SNUFF, 0.02, 1.0, (1500, 1200), -0.5)
# he pinches it out. Nothing, and then everything at once
put(sfx, SNUFF - 0.01, thump(150, 0.07), 0.05); put(sfx, FL - 0.012, shutter(), 0.07); put(sfx, FL, boom(0.55, 96, 40), 0.15); put(sfx, FL + 0.01, thump(70, 0.24), 0.12); put(music, FL + 0.02, chime(1568, 1.5), 0.018, 0.3); put(music, FL + 0.02, chime(2093, 1.2), 0.011, -0.3)
# the darkroom
drips(CC + 0.1, CD - 0.05, 0.05, 0.42, -0.4); hold(CC, CD + 0.05, (33, 40, 46), 0.036, 0.12, 0.25, 0.4); note(WD('photo', 'photograph') + 0.02, 64, 0.03, 1.6); note(WD('photo', 'photograph') + 0.03, 72, 0.022, 1.6)
# long enough to look at it properly
hold(CD, CE + 0.05, (33, 45, 52), 0.038, 0.25, 0.3, 0.2); think(CD + 0.1, CE - 0.25, 57, 0.032, 0.42, (0, 3, 6, 5, 0, -1, 0, 3)); bass(CD + 0.02, 33, 0.09, 1.0); bass(CD + 1.7, 40, 0.07, 0.8); bass(CD + 3.05, 39, 0.07, 0.8)
# Madame Zora
put(music, CE, gong(98, 2.4), 0.034, -0.1); hold(CE, CF + 0.05, (33, 45, 51, 54), 0.04, 0.35, 0.3, 0.7); wind(CE, CF, 0.018, 90, 420, 0.3, 0.5)
note(WD('spirits', 'one') + 0.02, 69, 0.04, 1.6); note(WD('spirits', 'two') + 0.02, 69, 0.038, 0.5); note(WD('spirits', 'two') + 0.2, 69, 0.038, 1.5)
hold(CF, KN[0] + 0.25, (33, 45, 51), 0.036, 0.15, 0.08, 0.5); spirit(KN[0], 0.32); hit(KN[0] + 0.02, (33, 39, 45, 51), 0.035, 0.1)
# "Was it me?"
heart(KN[1] + 0.3, 0.14); heart(KN[1] + 0.72, 0.09); spirit(KN[1], 0.32); spirit(KN[2], 0.32); hold(CG, KN[1], (33, 46), 0.03, 0.2, 0.08, 0.6); note(WD('good', 'good') + 0.04, 64, 0.04, 1.4); note(WD('good', 'good') + 0.06, 69, 0.034, 1.4)
# down through the carpet
put(sfx, CH + 0.02, creak(0.5), 0.07, -0.2); put(sfx, CH, rumble(CH2 - CH + 0.25, 34, 150), 0.1); drips(CH2 + 0.05, CI - 0.05, 0.05, 0.38, 0.5)
put(sfx, KN[3], clang(210), 0.16, -0.15); put(sfx, KN[3], thump(130, 0.2), 0.14); put(sfx, KN[3] + 0.16, clang(210), 0.035, 0.4); walk(CH2 + 0.08, CI - 0.08, 33, 126, 0.62)
hold(CI, KN[4], (33, 45, 51), 0.034, 0.1, 0.06, 0.5); spirit(KN[4], 0.24, 0.05)
hold(CJ + 0.05, LC + 0.05, (33, 45, 51), 0.036, 0.15, 0.15, 0.4); bass(CJ + 0.12, 33, 0.1, 0.9)
# the photograph again, with numbers on it
put(sfx, LC, shutter(), 0.045); put(sfx, LC, thump(52, 0.4), 0.15); hold(LC, C['COUNT'][0] + 0.05, (33, 45, 51), 0.04, 0.05, 0.2, 0.4); numbers(0, 0.055, (57, 60, 63, 66, 69)); countdown(33, 0.95, 0.45); tune(C0 + 1.05, RING, 0.02, 0.62, 1.7)
comment_(E0 - 0.05, 33, 0.8); signs()
# his own two hands, and a candle
hold(E0, E1 + 0.05, (33, 45, 51), 0.034, 0.2, 0.2, 0.4); note(WD('remember', 'remember') + 0.02, 60, 0.036, 1.4); note(WD('remember', "wouldn't") + 0.02, 63, 0.042, 1.7)
hold(E1, TAIL + 0.05, (33, 45, 51), 0.036, 0.2, 0.2, 0.3); bass(E1 + 0.05, 33, 0.09, 1.0); note(WD('beginning', 'beginning') + 0.02, 57, 0.036, 1.4)
finish()
