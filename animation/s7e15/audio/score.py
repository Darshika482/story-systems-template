#!/usr/bin/env python3
"""The Only Witness, case 15 (The Dead Language): music and sound.    python3 s7e15/audio/score.py  ->  s7e15/audio/bed.wav

One sound holds the film together: the dry snap of a stiff card. It is made once and it is played the same way every time, for us and for all five
of them. Under the five tests there is one plucked double bass: one note, always the same distance apart, from the first cut to the last. Each place
has one sound that belongs there, as loud as the other four and just as soon after the cut. The rest is a small chant in bare fifths for a language
that is dead, a walking bass for a doctor who is not worried, and an Amen for a man who mostly does weddings. Nothing in this film ticks.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
C2, C3, C4, C5, C6, C7, C8, C9, CT, CQ, LC, CTA0, E0, E1, TAIL, C0, FLIP, UP, TAPS, LAMP = (C[k] for k in ('C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'CT', 'CQ', 'LC', 'CTA0', 'E0', 'E1', 'TAIL', 'C0', 'FLIP', 'UP', 'TAPS', 'LAMP'))
B = 0.53                                                                                                # one card, one beat
own = np.random.default_rng(15); hiss = lambda t: own.standard_normal(len(t))

# ------------------------------------------------------------------ a card, a pack, a stick of chalk
def card_():                                                                                            # its edge, the flat of it, and the board bending once
    t = tt(0.15); a = norm(band(hiss(t), 900, 4600) * np.exp(-250 * t)); b = norm(band(hiss(t), 300, 1400) * np.exp(-90 * t)); c = np.sin(2 * np.pi * np.cumsum(215 + 190 * np.exp(-90 * t)) / SR) * np.exp(-55 * t)
    return norm((0.8 * a + 0.8 * b + 0.65 * c) * np.minimum(1, t / 0.0006))
CARD = card_(); TAP = norm(band(CARD, 120, 1300))                                                        # TAP: the same card, laid down on a table
def tick(hi=True): return TAP * 0.55 if hi else np.zeros(8)                                             # the shared parts want a watch here. They get a card
def pack(t_, g, loose): [put(sfx, t_ + o, x, g * k, 0.0) for o, x, k in ((0, norm(mix_(thump(150, 0.12), wood(430) * 0.35)), 1.0), (0.001, CARD, 0.55), (0.012 * loose, TAP, 0.5), (0.026 * loose, TAP, 0.36))]
def riffle(t0, d, n, g): [put(sfx, t0 + d * (i / n) ** 0.85, TAP, g * (0.5 + 0.5 * i / n), -0.15 + 0.3 * i / n) for i in range(n)]
def chalk(t0, d, g, lo=800, hi=3300, pan=0.2):                                                           # dry grains, not a hiss
    t = tt(d); x = band(hiss(t), lo, hi) * np.abs(np.sin(np.pi * 47 * t + 2 * np.sin(9 * t))) ** 3; put(sfx, t0, norm(x * np.minimum(1, np.minimum(t / 0.015, (d - t) / 0.12))), g, pan)
def organ(t0, t1, ms, g, a=0.12, r=0.3):                                                                 # a small one, in a country church
    t = tt(t1 - t0); x = sum(np.sin(2 * np.pi * mtof(m) * h * t + 0.7 * m) * k for m in ms for h, k in ((1, 1), (2, 0.42), (3, 0.1), (4, 0.12))); put(music, t0, norm(x) * np.minimum(1, t / a) * np.minimum(1, (t1 - t0 - t) / r), g, 0.1)

# ------------------------------------------------------------------ what must sound the same for everybody is not turned down when somebody speaks
vo = np.zeros(int(DUR * 100) + 2); [vo.__setitem__(slice(int(c['start'] * 100), int(c['end'] * 100) + 1), 1) for c in TL['chunks']]; sm = np.zeros_like(vo)
for i in range(1, len(vo)): sm[i] = sm[i - 1] + (1 - np.exp(-1 / 4 if vo[i] > sm[i - 1] else -1 / 30)) * (vo[i] - sm[i - 1])
under = lambda t_, d: 1 - d * sm[int((t_ % DUR) * 100)]
PULSE = upright(mtof(38), 0.5)
def snap(t_, g=0.115): put(sfx, t_ - 0.004, CARD, g / under(t_, 0.35), 0.12)
def pulse(t_, g=0.062): put(music, t_, PULSE, g / under(t_, 0.5), 0.0)

CHANT = (50, 53, 52, 48, 50)                                                                            # five notes, in bare fifths, and very old
def chant(t0, step, g, up=0, d=1.5, f=felt):
    for i, m in enumerate(CHANT): [put(music, t0 + i * step, f(mtof(m + up + k), d), g * (1 if k == 0 else 0.7), -0.2 + 0.4 * (k > 0)) for k in (0, 7)]

# ------------------------------------------------------------------ the first card is for us
[snap(t_) for t_ in [TAIL, *FLIP, *UP]]
hold(TAIL, C2 + 0.03, (26, 38, 45), 0.027, 0.2, 0.25); notes(0.0, (38, 50, 57), 0.03, 2.0); [pulse(FLIP[0] - k * B, 0.046) for k in (4, 3, 2, 1)]; [pulse(t_) for t_ in FLIP]
[put(music, t_ + 0.02, vibe(mtof(m), 1.0), 0.022, 0.25) for t_, m in zip(FLIP, (69, 72, 75))]
# Watson, who is trying very hard
sneak(C2 + 0.02, C3 - 0.12, 0, 0.022, B / 2); [put(music, WD('try', w) + 0.22 + 0.07 * i, vibe(mtof(m), 0.7), 0.02, 0.25) for w in ('red', 'green') for i, m in enumerate((74, 78))]; [notes(WT('try', 'no', k) + 0.2, (41, 47), 0.034, 0.9, 0.004) for k in (0, 1)]
# somebody turns the lamp, and there is a sentence on the wall
put(sfx, LAMP[0], lamp_clunk(), 0.07, 0.3); put(sfx, LAMP[0] + 0.06, band(creak(0.5), 180, 1500), 0.026, 0.25); put(sfx, LAMP[1], lamp_clunk(), 0.1, 0.2); hold(LAMP[0], C4 + 0.05, (26, 38, 45), 0.044, 0.5, 0.25); notes(LAMP[1] + 0.02, (38, 45, 50, 57), 0.036, 2.0, 0.02); chalk(TE('now') + 0.05, 0.4, 0.03, 700, 2900)
# an expert
walk(C4 + 0.03, C5 - 0.1, 38, 60 / B, 0.5, vb=False); chant(T('latin') + 0.1, 0.46, 0.015, 24, 1.2, vibe)
# it has company
put(sfx, C5 - 0.06, boom(0.6, 70, 34), 0.075); hold(C5, C6 + 0.05, (26, 33, 38), 0.03, 0.08, 0.35); chalk(C5 + 0.02, 0.22, 0.016, 700, 2400); [note(TE('company') + 0.1 + 0.2 * i, m, 0.036, 1.4) for i, m in enumerate((48, 50))]
# which of you can read it? The oldest benches in the building
hold(C6, T('notme') - 0.12, (26, 38, 44), 0.036, 0.15, 0.1, 0.3); bass(C6 + 0.03, 26, 0.08, 1.0); note(WD('who', 'read') + 0.02, 63, 0.032, 1.3); put(sfx, TE('who') + 0.08, band(creak(0.22), 180, 1400), 0.022, -0.3); put(sfx, TE('notme') + 0.07, band(creak(0.2), 180, 1400), 0.024, 0.3)
# the vicar! Of course
walk(C7 + 0.03, C8 - 0.12, 40, 60 / B, 0.5, vb=False); notes(WD('vicar', 'vicar') - 0.02, (40, 47, 52, 56), 0.015, 1.2, 0.004); [put(music, WD('vicar', 'latin') + 0.02 + 0.06 * i, vibe(mtof(m), 0.9), 0.02, 0.2) for i, m in enumerate((76, 80, 83))]
organ(C8 + 0.02, WD('wedd', 'weddings') - 0.03, (53, 60, 65, 69), 0.034, 0.12, 0.12); organ(WD('wedd', 'weddings') - 0.03, C9 + 0.05, (48, 60, 64, 67), 0.034, 0.05, 0.35)
# a fresh pack
pack(TAPS[0], 0.1, 1.0); pack(TAPS[1], 0.11, 0.35); hold(C9, CT[0] + 0.02, (26, 38, 45), 0.036, 0.5, 0.06, 0.2)

# ------------------------------------------------------------------ five tests. The bass does not know who is standing there
[pulse(CT[0] + k * B) for k in range(int((CQ - CT[0] - 0.2) / B) + 1)]
IN = 0.03
[put(sfx, CT[0] + IN + o, drop_, 0.051 * k, -0.35) for drop_ in (pop(1050, 2100, 0.05),) for o, k in ((0, 1), (0.16, 0.45), (0.31, 0.2))]                                                             # a cellar: one drop, and what the vault makes of it
put(sfx, CT[1] + IN, band(bell(1174, 0.8, ((1, 1, 5), (2.76, 0.3, 8), (5.4, 0.08, 12))), 250, 2400), 0.0148, 0.45); put(sfx, CT[1] + IN + 0.05, band(creak(0.24), 200, 1500), 0.0105, -0.4)                      # a ring: a far bell, a rope
put(sfx, CT[2] + IN, strings((57, 64, 69, 76), 1.0, 0.07, 0.55), 0.032, 0.35); put(sfx, CT[2] + IN + 0.16, strings((74,), 0.5, 0.08, 0.25), 0.007, -0.3)                                                       # an opera: they are tuning
[put(sfx, CT[3] + IN + o, norm(bell(f, 0.3, ((1, 1, 16), (2.32, 0.5, 20), (3.85, 0.25, 26)))), 0.026 * k, -0.3) for o, f, k in ((0, 1010, 1), (0.085, 985, 0.7), (0.15, 1020, 0.5))]                          # a kitchen: a lid that will not lie still
put(sfx, CT[4] + IN, norm(bell(mtof(50), 1.5, ((0.5, 0.7, 1.4), (1, 1, 1.8), (1.2, 0.6, 2.2), (1.5, 0.4, 2.4), (2, 0.6, 2.6), (3, 0.34, 3.2), (4.1, 0.16, 4))) * np.minimum(1, tt(1.5) / 0.02) * np.minimum(1, (1.5 - tt(1.5)) / 0.4)), 0.06, 0.2)  # a tower: somebody has touched the bell

# ------------------------------------------------------------------ so
hold(CQ + 0.06, LC + 0.08, (26, 38, 45), 0.042, 0.25, 0.3); [note(T('sowho') + 0.02 + o, m, 0.03, 1.4) for o, m in ((0, 50), (WD('sowho', 'killed') - T('sowho'), 53), (TE('sowho') - T('sowho') + 0.02, 52))]
put(sfx, LC, thump(52, 0.4), 0.13); numbers(0, 0.055, (62, 65, 69, 72, 76)); countdown(26, 0.95, 0.3)
comment_(E0 - 0.05, 38, 0.5, 60 / B); signs(0.75)
# he nearly had it
sneak(E0 + 0.04, E1 - 0.12, 0, 0.026, B / 2); [put(music, WD('nearly', 'time') + 0.16 + 0.07 * i, vibe(mtof(m), 0.8), 0.022, 0.25) for i, m in enumerate((74, 78, 81))]
hold(E1, TAIL + 0.02, (26, 38, 45), 0.038, 0.2, 0.1); bass(E1 + 0.04, 26, 0.08, 1.0); riffle(WD('oncemore', 'then') + 0.02, 0.36, 13, 0.05)
finish()
