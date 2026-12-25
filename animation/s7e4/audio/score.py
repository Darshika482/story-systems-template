#!/usr/bin/env python3
"""The Only Witness, case 4 (The Drawing): music and sound.    python3 s7e4/audio/score.py  ->  s7e4/audio/bed.wav

A double bass, a vibraphone and a hole in the roof. E minor. There is a five note tune, and it is played twice: once when the witness holds
up the drawing, and once over the line-up, where every step that went up goes down. Nobody will ever notice, and nobody needs to.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
CB, CC, CD, CE, CF, CG, CH, CI, CJ, LC, CTA0, CK, CL, TAIL, C0, PEEK, DROP = (C[k] for k in ('CB', 'CC', 'CD', 'CE', 'CF', 'CG', 'CH', 'CI', 'CJ', 'LC', 'CTA0', 'CK', 'CL', 'TAIL', 'C0', 'PEEK', 'DROP'))
W_ = lambda t: t if t >= 0 else t + DUR
TUNE = (64, 67, 70, 69, 74); OVER = tuple(128 - m for m in TUNE)                                        # the tune; and the tune the other way up
def tune(t_, ms, g=0.035, step=0.3): [put(music, W_(t_ + i * step), vibe(mtof(m), 2.0), g * (1.15 if i == len(ms) - 1 else 1), -0.3 + 0.15 * i) for i, m in enumerate(ms)]
def paper(t_, g=0.05, d=0.26, pan=0.0): put(sfx, t_, norm(band(noise(d), 420, 2100) * env(d, 0.03, curve=4)), g, pan)
def snip(t_, g=0.07, pan=0.15): put(sfx, t_, norm(mix_(click(3000, 0.016), np.concatenate([np.zeros(int(0.07 * SR)), click(2300, 0.022) * 0.9]))), g, pan)
def leak(t_, g=0.05, pan=-0.4): put(sfx, t_, drip(), g, pan)
# the drawing
hold(W_(TAIL - DUR), CB + 0.25, (40, 47, 55), 0.045, 0.2, 0.3, 0.2); tune(TAIL - DUR + 0.06, TUNE); bass(0.35, 40, 0.12, 1.2)
paper(PEEK - 0.02, 0.05); hit(WD('drew', 'killer') + 0.02, (28, 40, 47, 55), 0.03, 0.12); leak(0.62); leak(2.36, 0.04)
# Watson has solved it
walk(CB + 0.05, CC - 0.06, 40, 104, 0.6); paper(CB + 0.06, 0.03, 0.2, 0.3); paper(DROP, 0.05, 0.24, 0.2); note(DROP + 0.26, 59, 0.05); note(DROP + 0.26, 64, 0.04)
hit(CC - 0.04, (40, 47, 55, 58), 0.022, 0.05); numbers(0, 0.03, (64,)); walk(TE('numtwo') + 0.05, CD - 0.1, 40, 104, 0.62); note(T('barber') - 0.05, 52, 0.05, 1.0)
# and at the barber's there is no music, only work
snip(CD + 0.1); snip(CD + 0.34); snip(CD + 0.72, 0.06); snip(CD + 0.94, 0.05)
# no
put(sfx, CE, thump(56, 0.3), 0.12); hold(CE, CF, (40, 47, 54), 0.04, 0.25, 0.25); bass(CE + 0.04, 40, 0.1, 1.0); note(T('nope') + 0.02, 58, 0.055, 1.4); leak(CE + 1.62, 0.045)
walk(CF + 0.05, CG - 0.1, 40, 104, 0.6); paper(CF + 0.04, 0.04, 0.22, 0.2)
hold(CG, CH + 0.1, (40, 47, 55, 58), 0.036, 0.3, 0.3, 0.5); note(WD('saw', 'exactly') + 0.02, 70, 0.04); note(WD('saw', 'saw') + 0.02, 69, 0.045); leak(CG + 1.86, 0.05); leak(CH - 0.32, 0.04, -0.2)
think(CH + 0.05, CI - 0.05, 52, 0.04, 0.35); hold(CH, CI + 0.1, (40, 47), 0.032, 0.2, 0.2)
hold(CI, CJ + 0.1, (39, 46, 55), 0.04, 0.2, 0.3, 0.5); note(WD('notstand', 'not') + 0.02, 63, 0.05, 1.8); leak(TE('notstand') + 0.18, 0.06); leak(TE('notstand') + 0.5, 0.035, -0.1)
thunder(CJ - 0.1, 0.085, 2.2); hold(CJ, LC + 0.05, (28, 40, 47, 54), 0.042, 0.3, 0.3); note(T('enough') + 0.02, 71, 0.04); note(WD('enough', 'do') + 0.02, 64, 0.045, 1.6)
# six people and one drawing
put(sfx, LC, thump(52, 0.4), 0.15); hold(LC, C['COUNT'][0], (40, 47, 58), 0.045, 0.1, 0.2, 0.4); bass(LC + 0.02, 40, 0.13, 1.2); paper(LC, 0.04, 0.2)
tune(C0 + 0.95, OVER, 0.024, 0.75); numbers(1, 0.06, (64, 67, 71, 74, 76, 79)); countdown(40, 0.95, 0.45)
comment_(CK - 0.05, 40, 0.8); signs()
# the end, which is the beginning in somebody else's hands
hold(CK, CL + 0.1, (40, 47, 54), 0.036, 0.25, 0.25, 0.4); note(WD('still', 'beard') + 0.02, 58, 0.045, 1.4); leak(CK + 0.1, 0.04)
paper(T('whodrew') + 0.08, 0.055, 0.28); hold(CL, TAIL + 0.05, (40, 47, 55), 0.04, 0.3, 0.2, 0.2); bass(CL + 0.04, 40, 0.1, 1.0); note(WD('whodrew', 'this') + 0.04, 71, 0.045, 1.6)
finish()
