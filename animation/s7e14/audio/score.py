#!/usr/bin/env python3
"""The Only Witness, case 14 (The Machine): music and sound.    python3 s7e14/audio/score.py  ->  s7e14/audio/bed.wav

The machine has a tune of her own: four clean notes going up when she wakes, and little even ones while she thinks. Everybody else gets one bar
in one place: something by a pool, something in a kitchen, something in a garage, something among the plants. All four are the same length and
end the same way. When five people say "What machine?" there is no music at all. When she is switched off, her four notes go down again.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
ON, CB, CC, CD, CE, CF, CG, CH, CI, CJ, CK, CL, CM, CN, LC, CTA0, E0, E1, OFF, TAIL, C0, SNAP = (C[k] for k in ('ON', 'CB', 'CC', 'CD', 'CE', 'CF', 'CG', 'CH', 'CI', 'CJ', 'CK', 'CL', 'CM', 'CN', 'LC', 'CTA0', 'E0', 'E1', 'OFF', 'TAIL', 'C0', 'SNAP')); NODS, TH = C['NODS'], C['thinks']
W_ = lambda t: t if t >= 0 else t + DUR
glass = lambda m, d=1.3: bell(mtof(m), d, ((1, 1, 2.6), (2.0, 0.22, 6), (3.0, 0.06, 9)))                   # her own instrument
HERS = (76, 81, 83, 88)
def wake(t_, g=0.05, ms=HERS, step=0.12): [put(music, W_(t_ + i * step), glass(m, 1.5 - 0.15 * i), g * (1.15 if i == len(ms) - 1 else 0.85), -0.25 + 0.17 * i) for i, m in enumerate(ms)]
def thinking(a, b, g=0.022):                                                                            # a small even pulse, in no hurry at all
    n = max(2, int((b - a) / 0.105)); [put(sfx, a + 0.02 + i * (b - a - 0.04) / n, glass((81, 88, 83, 90)[i % 4] - 12, 0.16), g * (0.7 + 0.3 * (i % 2)), -0.2 + 0.4 * (i % 2)) for i in range(n)]
def water(t0, t1, g):                                                                                   # a pool at night, doing nothing much
    n = int((t1 - t0) * SR); t = np.arange(n) / SR; x = band(rng.standard_normal(n), 140, 620); x *= 0.5 + 0.5 * np.sin(2 * np.pi * 0.55 * t + 0.6) ** 2; x *= np.minimum(1, np.minimum(t / 0.1, (t1 - t0 - t) / 0.15).clip(0)); put(sfx, t0, norm(x), g, 0.25)
    for k in np.arange(t0 + 0.25, t1 - 0.2, 0.52): put(sfx, k + 0.1 * rng.random(), blip(520 + 260 * rng.random(), 0.06), g * 0.35, 0.5 - rng.random())
def bar(t0, t1, root, chord_, line, g=1.0):                                                             # one bar for one alibi: bass, chord, four notes
    d = (t1 - t0) / 4; bass(t0 + 0.02, root, 0.1 * g, 0.7); bass(t0 + 1.5 * d, root + 7, 0.075 * g, 0.5); bass(t0 + 2 * d, root + 12, 0.08 * g, 0.6); bass(t0 + 3.5 * d, root + 11, 0.07 * g, 0.4)
    for k in (0.5, 2.5): [put(music, t0 + k * d, vibe(mtof(m), 0.9), 0.02 * g, -0.3 + 0.2 * i) for i, m in enumerate(chord_)]
    for i, m in enumerate(line): put(music, t0 + i * d + (0.02 if i else 0.06), vibe(mtof(m), 1.1), 0.026 * g, 0.25 - 0.1 * i)
# the dark, and then she comes on
wake(ON, 0.05); put(sfx, ON, boom(0.9, 70, 36), 0.16); put(sfx, ON, norm(slide(0.42, True)), 0.006); hold(W_(TAIL - DUR), CB + 0.05, (28, 40, 47), 0.044, 0.25, 0.1, 0.25); bass(WD('hello', 'saw') - 0.02, 28, 0.1, 1.1); note(WD('hello', 'everything') + 0.02, 67, 0.036, 1.6); note(WD('hello', 'everything') + 0.03, 71, 0.028, 1.6)
[thinking(a, b) for a, b in TH]
# question, compliment, question, compliment
hold(CB, CC + 0.05, (28, 40, 47), 0.032, 0.12, 0.15, 0.3); bass(CB + 0.04, 28, 0.09, 0.8); [put(music, T('great') + 0.12 * i, glass(m, 0.9), 0.02, 0.2) for i, m in enumerate((83, 88))]
walk(CC + 0.02, T('right1') - 0.1, 28, 112, 0.7); hold(CC, CD + 0.05, (28, 40, 46), 0.03, 0.12, 0.15, 0.3); [put(music, WD('right1', 'right') + 0.02 + 0.1 * i, glass(m, 1.0), 0.026, 0.2) for i, m in enumerate((83, 86, 88))]
hold(CD, CE + 0.05, (28, 40, 45), 0.032, 0.12, 0.2, 0.3); hit(WD('notbut', 'not') + 0.02, (28, 40, 46, 52), 0.03, 0.12); [put(music, WD('right2', 'right') + 0.02 + 0.1 * i, glass(m, 1.0), 0.026, 0.2) for i, m in enumerate((83, 86, 88))]
hold(CE, CF - 0.02, (28, 40, 46, 52), 0.036, 0.3, 0.05, 0.6); heart(CE + 0.12, 0.11); note(WD('memory', 'memory') + 0.02, 64, 0.034, 1.4); [put(music, WD('cloud', 'cloud') + 0.02 + 0.09 * i, glass(m, 1.3), 0.028, 0.2) for i, m in enumerate((88, 95))]
# above it all. The only wide, warm chord in the film
put(sfx, CF - 0.02, boom(0.6, 60, 34), 0.07); wind(CF, CG + 0.05, 0.03, 90, 420, 0.2, 0.25); hold(CF, CG + 0.12, (36, 48, 55, 59, 64), 0.05, 0.12, 0.35, 0.15); [put(music, CF + 0.05 + 0.13 * i, felt(mtof(m), 2.0), 0.03, -0.4 + 0.1 * i) for i, m in enumerate((60, 64, 67, 71, 74, 79, 83))]; put(sfx, T('cantfind') + 0.2, creak(0.35), 0.05, -0.1); put(sfx, TE('cantfind') + 0.06, creak(0.4), 0.04, 0.1)
# the hall, and a clock
put(sfx, CG, thump(120, 0.16), 0.06); tick_tock(CG + 0.1, CH, 0.024, 0.86, (1300, 1050), 0.4); hold(CG, CH + 0.03, (28, 40, 47), 0.036, 0.15, 0.15, 0.3); bass(CG + 0.08, 28, 0.1, 1.0); bass(CG + 1.7, 35, 0.07, 0.8); note(WD('carried', 'nobody') + 0.02, 67, 0.03, 1.6)
# four places. Four witnesses. The same bar each time, in a different coat
water(CH, CI, 0.05); bar(CH, CI, 33, (60, 64, 67, 71), (76, 72, 71, 67)); put(sfx, NODS[0] + 0.32, norm(mix_(thump(105, 0.18), band(noise(0.18), 160, 520) * env(0.18, 0.02, curve=5) * 0.5)), 0.1, 0.1)
bubbling(CI, CJ, 0.028, -0.4); bar(CI, CJ, 31, (59, 62, 65, 69), (74, 71, 69, 65)); put(sfx, CI + 0.02, clang(640), 0.022, 0.5); [put(sfx, NODS[1] + 0.42 + 0.11 * i, wood(1050 + 160 * i), 0.07, 0.2) for i in range(2)]
put(sfx, CJ, slam(), 0.03, -0.3); put(sfx, CJ + 0.62, drip(), 0.05, 0.5); bar(CJ, CK, 29, (57, 60, 64, 67), (72, 69, 67, 64)); put(sfx, NODS[1] + (CJ - CI) + 0.42, clang(520), 0.018, 0.55)
bar(CK, CL, 28, (56, 59, 62, 67), (71, 68, 67, 62)); drips(CK + 0.2, CL - 0.5, 0.035, 0.8, -0.5); put(sfx, SNAP, norm(mix_(clack(), thump(150, 0.12) * 0.8, wood(620) * 0.6)), 0.15, 0.25)
# "The machine saw you!"  and nobody knows what he is talking about
hit(CL + 0.0, (28, 40, 47, 52), 0.026, 0.07); hold(CL, CM - 0.04, (28, 40, 46, 52), 0.03, 0.1, 0.05, 0.6); bass(CL + 0.5, 28, 0.06, 0.6); bass(CL + 1.05, 29, 0.06, 0.6)
put(sfx, CM + 0.02, tock(900), 0.03, -0.4); put(sfx, TE('what') + 0.16, tock(1050), 0.05, -0.4); put(sfx, TE('what') + 0.5, tock(850), 0.045, -0.4)
hold(CN, LC + 0.05, (28, 40, 47), 0.036, 0.12, 0.12, 0.4); bass(CN + 0.1, 28, 0.1, 0.9)
# five on the stairs
put(sfx, LC, thump(52, 0.4), 0.15); hold(LC, C['COUNT'][0] + 0.05, (28, 40, 47), 0.04, 0.05, 0.2, 0.4); numbers(0, 0.055, (64, 67, 71, 74, 76)); countdown(28, 0.95, 0.45); [put(music, C0 + 0.9 + 0.8 * i, vibe(mtof(m), 1.6), 0.018, -0.3 + 0.12 * i) for i, m in enumerate((76, 72, 71, 67, 64))]
comment_(E0 - 0.05, 28, 0.8); signs()
# would he like it as a poem? He would not
hold(E0, E1 + 0.05, (28, 40, 47), 0.032, 0.15, 0.15, 0.2); [put(music, WD('poem', 'poem') + 0.02 + 0.09 * i, glass(m, 1.1), 0.026, 0.2) for i, m in enumerate((83, 86, 88, 91))]
hold(E1, OFF, (28, 40, 46), 0.034, 0.15, 0.04, 0.3); bass(E1 + 0.05, 28, 0.09, 1.0); bass(WD('offon', 'on') + 0.02, 27, 0.08, 0.8)
put(sfx, OFF - 0.012, click(1500, 0.03), 0.1); put(sfx, OFF, thump(150, 0.08), 0.1); wake(OFF + 0.01, 0.036, HERS[::-1], 0.075)
finish()
