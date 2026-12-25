#!/usr/bin/env python3
"""The Only Witness, case 11 (The Waxwork): music and sound.    python3 s7e11/audio/score.py  ->  s7e11/audio/bed.wav

A music box in D minor that somebody wound up before closing time, low strings, and a grandfather clock two rooms away.
The guard has steps and keys; then the lantern has the floor to itself. Dinner is one bar of lute, and a cough.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
F5, S6, LA, WK, TH, SW, WV, BT, AL, LC, C0, CTA0, E0, TAIL, PER, PEAK, CAD = (C[k] for k in ('F5', 'S6', 'LA', 'WK', 'TH', 'SW', 'WV', 'BT', 'AL', 'LC', 'C0', 'CTA0', 'E0', 'TAIL', 'PER', 'PEAK', 'CAD'))
hall = lambda t_: t_ < F5 or SW <= t_ < WV or BT <= t_ < C0 or t_ >= CTA0
def box(t_, m, g=0.04, pan=0.25, d=2.0): put(music, t_, musicbox(mtof(m), d), g, pan)
def waltz(t0, ms, step=0.42, g=0.04): [box(t0 + i * step, m, g * (1.0 if i % 3 == 0 else 0.72), 0.34 - 0.12 * (i % 3)) for i, m in enumerate(ms) if m]
def keys(t_, g=0.012, pan=0.0): [put(sfx, t_ + d_, bell(f_, 0.14), g * k_, pan) for d_, f_, k_ in ((0, 2350, 1), (0.035, 2960, 0.7), (0.08, 2640, 0.5))]
def clang_(d=0.5): return norm(mix_(thump(118, 0.16), bell(710, d, ((1, 1, 7), (2.7, 0.4, 12), (4.1, 0.15, 20))) * 0.55, click(1500, 0.02) * 0.35))
def cough(): return norm(np.concatenate([band(noise(0.1), 320, 1300) * env(0.1, 0.004, curve=6) + 0.5 * thump(150, 0.1)[:int(0.1 * SR)], np.zeros(int(0.07 * SR)), 0.6 * band(noise(0.13), 280, 1000) * env(0.13, 0.008, curve=5)]))
# a clock two rooms away: 33 ticks to the film, so that it walks straight through the loop. In the countdown the watch takes over
P_ = DUR / 33
for n in range(33):
    if hall(n * P_): put(sfx, n * P_, tock(600 if n % 2 else 500), 0.034, -0.55)
# somebody in that hall. Nobody could swear to it
for n in range(11):
    t_ = PEAK + n * PER - 0.95
    if hall(t_) or C0 <= t_ < CTA0: u = tt(1.25) / 1.25; put(sfx, t_, norm(band(noise(1.25), 210, 560)[:len(u)] * np.sin(np.pi * u) ** 2), 0.009, 0.2)
# six of them
hold(0.0, F5 + 0.1, (38, 45, 53), 0.045, 0.25, 0.3); bass(0.04, 38, 0.1, 1.8); waltz(0.06, (74, 77, 81, 80, 77, 74, 73), g=0.044)
# the rounds
hold(F5, S6 + 0.15, (38, 45), 0.032, 0.2, 0.25)
for n in range(4): step_(F5 + 0.01 + n / CAD, 0.12, -0.45 + 0.2 * n); keys(F5 + 0.14 + n / CAD, 0.011, -0.4 + 0.2 * n)
for c_, m in zip(C['COUNTS'], (62, 65, 68, 69, 74)): note(c_ + 0.03, m, 0.034, 1.0, 0.15)
step_(S6 + 0.28, 0.1, 0.25); step_(S6 + 0.5, 0.09, 0.2); put(sfx, S6 + 0.5, creak(0.34), 0.018, 0.2); keys(S6 + 0.56, 0.009, 0.25); hold(S6 + 0.1, LA + 0.06, (38, 44, 51), 0.05, 0.7, 0.08, 0.6); note(WD('six', 'six') + 0.02, 75, 0.04, 0.9)
put(sfx, LA, clang_(), 0.2, 0.1); hit(LA, (26, 38, 44), 0.05, 0.2); put(sfx, LA + 0.05, rolling(0.8, 240, 1100, 9) * np.linspace(1, 0.25, int(0.8 * SR))[:len(rolling(0.8))], 0.055, 0.1)
for d_, g_ in ((0.17, 0.02), (0.36, 0.015), (0.6, 0.01)): put(sfx, LA + d_, bell(1980 + 400 * d_, 0.16), g_, 0.15)
# a workshop full of witnesses
bubbling(WK, SW, 0.016, 0.45); walk(WK + 0.05, TH - 0.12, 38, 104, 0.55); hold(WK, TH, (50, 53), 0.02, 0.2, 0.2); note(TE('refuses') + 0.04, 68, 0.045, 0.8); put(sfx, TH, thump(52, 0.4), 0.09); chord(TE('thatone') + 0.03, (38, 45, 50, 53), 0.055, 0.5, 0.4)
# number two
hold(SW, WV, (38, 45, 53), 0.032, 0.2, 0.06); waltz(SW + 0.03, (81, 80, 77, 74, 73), g=0.03); put(sfx, TE('sweating') + 0.02, drip(), 0.035, -0.45)
# one bar of lute, until somebody notices the audience
q = 0.158; lute = lambda t_, m, g=0.075, d=0.55: put(music, t_, pluck(mtof(m), d, 0.5), g, -0.15)
[lute(WV + 0.02 + 0.014 * i, m, 0.05) for i, m in enumerate((50, 57, 62, 65))]; [lute(WV + 0.02 + q * i, m, 0.055) for i, m in enumerate((None, 69, 67, 65, 64, 62)) if m]; lute(WV + 0.02 + 6 * q, 61, 0.05, 0.1)
put(sfx, T('wives') + 0.86 + 0.6, cough(), 0.055, 0.05)
# why is there a butler
hold(BT, AL + 0.1, (38, 45, 53), 0.032, 0.2, 0.2); waltz(BT + 0.03, (74, 77, 81, 80), g=0.028); note(TE('butler') - 0.02, 69, 0.036, 0.8); note(TE('butler') + 0.09, 73, 0.034, 0.8)
bass(AL + 0.03, 38, 0.11, 1.2); hold(AL, LC + 0.1, (38, 45), 0.03, 0.2, 0.25); chord(TE('always') + 0.05, (38, 50, 53), 0.07, 0.5, 0.45)
# which one is alive
hold(LC, C0 + 0.1, (38, 44, 53), 0.042, 0.2, 0.2, 0.35); bass(LC + 0.03, 38, 0.11, 1.2); numbers(0, 0.066, (62, 65, 68, 74, 77, 80))
countdown(38, 0.95, 0.4)
comment_(T('staring') - 0.15, 38, 0.6); signs()
# they are all staring. The last note is a C sharp, and the first one of the film is a D
hold(E0, DUR + 0.25, (37, 44, 50), 0.042, 0.3, 0.35, 0.4); [box(t_, m, 0.032, 0.3) for t_, m in ((E0 + 0.06, 80), (T('staring') + 0.42, 77), (TE('staring') + 0.03, 74), (DUR - 0.36, 73))]
finish()
