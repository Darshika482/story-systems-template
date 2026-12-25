#!/usr/bin/env python3
"""The Only Witness, case 18 (Silence): music and sound.    python3 s7e18/audio/score.py  ->  s7e18/audio/bed.wav

The band has been told to keep it down as well. A piano starts a small tune, she says "Quiet, please", and it stops before the last note. It never
gets that note, not even when somebody asks how it ends. When Watson says "Murder!" the orchestra wants to do what orchestras do, and gets the bell
instead of the third beat; then it does it again, very small. Apart from that: a fire, a page, toes, a heavy door, and once the whole open night.
All five readers get the same line on the bass and one small sound of their own when we come to them, all of them equally loud.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
CM, BELL, CS, CW, CEN, C6, W0, W1, X0, X1, L0, L1, LC, CTA0, E0, E1, TAIL, C0, SHUT, FLY, WIN2, TAPS, PAGE = (C[k] for k in ('CM', 'BELL', 'CS', 'CW', 'CEN', 'C6', 'W0', 'W1', 'X0', 'X1', 'L0', 'L1', 'LC', 'CTA0', 'E0', 'E1', 'TAIL', 'C0', 'SHUT', 'FLY', 'WIN2', 'TAP', 'PAGE')); UP, SOLO = C['UP'], C['SOLO']
def fire(t0, t1, g=0.05, pan=0.35):                                                                      # wood, thinking about it. Single pops, no roar
    tp = t0 + 0.1
    while tp < t1 - 0.06:
        for i in range(rng.integers(1, 4)): put(sfx, tp + 0.035 * i * rng.uniform(0.6, 1.6), norm(mix_(click(rng.uniform(900, 1700), 0.014), thump(rng.uniform(260, 420), 0.03) * 0.5)), g * rng.uniform(0.25, 1.0), pan + rng.uniform(-0.15, 0.15))
        tp += rng.uniform(0.22, 0.75)
    put(sfx, t0, rumble(t1 - t0, 45, 170), g * 0.32, pan)
def page(d=0.4):                                                                                        # one sheet of paper: up, over, and down
    n = int(d * SR); t = np.arange(n) / SR; up = band(noise(d), 520, 2300) * np.exp(-((t - 0.3 * d) / (0.16 * d)) ** 2) * (0.7 + 0.3 * np.sin(2 * np.pi * 34 * t)); down = band(noise(d), 260, 1300) * np.where(t > 0.66 * d, np.exp(-(t - 0.66 * d) * 26), 0) * 1.5
    return norm(up + down)
def brass(): return norm(mix_(bell(2217, 1.5, ((1, 1, 2.7), (2.01, 0.3, 4.2), (2.74, 0.2, 7), (4.9, 0.08, 15))), click(2600, 0.012) * 0.35))      # hers
def toe(t_, g, pan=0.0): put(sfx, t_, norm(mix_(thump(rng.uniform(150, 175), 0.05), band(noise(0.05), 180, 850) * env(0.05, 0.006, curve=6) * 0.5)), g, pan)
def coo(d=0.34):                                                                                        # somebody on the steps who is not impressed
    t = tt(d); f = 415 + 70 * np.sin(np.pi * t / d) ** 2; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.8 * (0.62 + 0.38 * np.sin(2 * np.pi * 23 * t)))
def flap(d=1.0):                                                                                        # one of them leaving: a few claps of the wings, and then only air
    out = np.zeros(int(d * SR)); tb, k = 0.0, 0
    while tb < d - 0.06:
        x = band(noise(0.055), 230, 1350) * env(0.055, 0.004, curve=7); x = norm(x) + (0.6 * np.pad(click(1050, 0.02), (0, len(x)))[:len(x)] if k < 5 else 0); i = int(tb * SR); out[i:i + len(x)] += x[:len(out) - i] * (1 - tb / d) ** 1.3; tb += rng.uniform(0.094, 0.122); k += 1
    return norm(out)
tap = lambda f=210: norm(mix_(thump(f, 0.06), wood(520) * 0.25))
brush = lambda d=0.17: norm(band(noise(d), 380, 1900) * np.sin(np.pi * tt(d) / d) ** 1.5)
tune = lambda t_, n=4, g=0.066, step=0.25, up=0: [note(t_ + i * step, m + up, g * (1, 0.86, 0.94, 0.8)[i], 1.5, -0.2 + 0.12 * i) for i, m in enumerate((62, 65, 69, 68)[:n])]
def dun(t_, g=1.0, up=0, third=None):                                                                    # what orchestras do when somebody says murder
    D, G_ = (57, 62, 65, 69, 74), (56, 62, 65, 68, 74); st = lambda ms, d, r: strings([m + up for m in ms], d, 0.01, r)
    for k in (0, 0.14): chord(t_ + k, [m + up for m in D], 0.05 * g, 0.26, 0.66); bass(t_ + k, 38, 0.05 * g, 0.3); put(music, t_ + k, st(D, 0.13, 0.06), 0.05 * g)
    if third: chord(third, [m + up for m in G_], 0.05 * g, 1.1, 0.66); bass(third, 32, 0.07 * g, 0.9); put(music, third, st(G_, 0.7, 0.6), 0.04 * g)
def door_shut(): return norm(mix_(boom(0.8, 78, 38) * 0.55, thump(112, 0.2) * 0.8, wood(230) * 0.5, band(noise(0.16), 170, 800) * env(0.16, 0.002, curve=6) * 0.5))      # two hundred kilos of oak, let go of politely
# the room. She has asked for quiet, and she gets it in the middle of a bar
fire(E1 + 0.02, DUR + CM - 0.02, 0.045, 0.45); put(sfx, 0.0, boom(0.8, 62, 34), 0.07); tune(0.08); bass(0.08, 38, 0.08, 0.9)
bass(TE('quiet') + 0.04, 38, 0.075, 0.6)
# "Murder!"  Two beats of a big orchestra, and then the bell
dun(BELL - 0.28, 0.85); put(sfx, BELL, brass(), 0.15, 0.2); put(sfx, BELL, tap(300), 0.05, 0.2)
# "Murder."  The same again, for a man who has understood
dun(TE('small') - 0.12, 0.4, 12, TE('small') + 0.16)
fire(CS, C6, 0.04, 0.45); bass(CW + 0.06, 38, 0.085, 0.8); bass(WD('want', 'kill') + 0.02, 41, 0.075, 0.7)
bass(T('ends') - 0.03, 36, 0.08, 0.7); note(WD('ends', 'the') - 0.24, 64, 0.045, 1.2, 0.2); note(TE('ends') - 0.2, 68, 0.05, 1.0, 0.2); note(TE('ends') - 0.19, 69, 0.04, 1.0, -0.2)
# five people look up, at once. Then somebody turns over
fire(C6, SOLO[0], 0.05, 0.3); notes(UP[0] + 0.02, (57, 62, 65, 69, 76), 0.026, 0.5, 0.006); put(sfx, UP[1] + 0.0, page(0.36), 0.085, -0.25)
# five excuses. The same three notes for each of them
def excuse(i, root, own):
    a, b = SOLO[i], SOLO[i + 1]; n = max(2, int(round((b - 0.3 - a) / 1.3))); [bass(a + 0.03 + k * (b - 0.33 - a) / n, root + (0, 7, 5, 7, 5)[k] if k < n else root + 3, 0.09 if k == 0 else 0.065, 0.8 if k == 0 else 0.6) for k in range(n + 1)]; note(a + 0.06, root + 24, 0.026, 1.4, -0.2); note(b - 0.29, root + 31, 0.024, 1.0, 0.2); own()
excuse(0, 38, lambda: put(sfx, SOLO[0] - 0.02, brush(0.3), 0.075, 0.3))
excuse(1, 36, lambda: put(sfx, SOLO[1] - 0.02, page(0.3), 0.075, 0.15))
excuse(2, 34, lambda: [put(sfx, SOLO[2] + d, tap(f), 0.05, -0.4) for d, f in ((0.0, 420), (0.05, 520), (0.16, 380))] and fire(SOLO[2] + 0.2, SOLO[3], 0.06, -0.4))
excuse(3, 38, lambda: put(sfx, SOLO[3] - 0.02, creak(0.3), 0.034, 0.15))
excuse(4, 36, lambda: [put(sfx, SOLO[4] + d, tap(300), 0.06, -0.15) for d in (0.0, 0.13)])
for i in (0, 1, 3, 4): fire(SOLO[i] + 0.05, SOLO[i + 1], 0.034, 0.45)
# he gets up. Nobody hears him do it. The bass counts his toes
fire(W0, X0, 0.03, 0.4); put(sfx, W0 + 0.24, creak(0.22), 0.012, 0.1)
for k in range(4): toe(W1 + 0.1 + 0.235 * k, 0.065, 0.08 * (-1) ** k); bass(W1 + 0.1 + 0.235 * k, (50, 53, 57, 56)[k], 0.055, 0.22)
put(sfx, W1 + 0.45, latch(), 0.035, 0.12); put(sfx, W1 + 0.5, door_creak(0.36, 120), 0.02, 0.12)
# outside. The whole night, one heavy door, one pigeon with an opinion; and then all of them
wind(X0, L0, 0.022, 85, 380, 0.05, 0.06); put(sfx, SHUT - 0.03, door_shut(), 0.17); put(sfx, SHUT + 0.03, latch(), 0.05); put(sfx, SHUT + 0.12, coo(), 0.085, 0.55)
for k, p in enumerate((-0.6, 0.6, 0.0, -0.3, 0.45)): put(sfx, FLY + 0.02 + 0.043 * k, flap(1.05 + 0.13 * k), 0.17, p)
put(sfx, WIN2, click(1300, 0.025), 0.13, -0.3)
# and in again. Nothing has happened
fire(L0, LC, 0.05, 0.35); put(sfx, L0 + 0.62, creak(0.25), 0.012, 0.1); dun(LC - 0.28, 0.5, 0, LC)
# five of them, with numbers on
put(sfx, LC, thump(52, 0.4), 0.13); hold(LC, C['COUNT'][0] + 0.05, (38, 45, 50), 0.03, 0.05, 0.2, 0.3); numbers(0, 0.05, (62, 65, 69, 72, 76)); countdown(26, 0.8, 0.4); tune(C0 + 0.9, 4, 0.024, 0.95, 12)
comment_(E0 - 0.05, 38, 0.72); signs(0.85)
# how does it end? The piano would like to know that too
fire(E0, E1, 0.036, 0.4); put(sfx, E0 + 0.0, page(0.34), 0.07, 0.1); bass(E0 + 0.05, 34, 0.085, 0.9); tune(TE('end') - 0.1, 3, 0.06, 0.14)
bass(E1 + 0.08, 33, 0.085, 0.9); bass(WD('page', 'one') + 0.02, 38, 0.08, 0.6)
finish()
