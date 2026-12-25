#!/usr/bin/env python3
"""The Only Witness, case 2 (The Liar): music and sound.    python3 s7e2/audio/score.py  ->  s7e2/audio/bed.wav

A birthday party on a music box, with a plucked bass that knows something. The questions are a small game show: every answer lands on a
card, and when the card turns over the note goes up. The first bar of the tune begins with the last shot, so the loop has no seam.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
CA, CB, CC, CD, CE, CF, CG, L1, W1, L2, W2, L3, W3, TWO0, ST0, LC, CTA0, BG0, TAIL, BITE, FLOP, FL, WIPE, YOU = (C[k] for k in ('CA', 'CB', 'CC', 'CD', 'CE', 'CF', 'CG', 'L1', 'W1', 'L2', 'W2', 'L3', 'W3', 'TWO0', 'ST0', 'LC', 'CTA0', 'BG0', 'TAIL', 'BITE', 'FLOP', 'FL', 'WIPE', 'YOU'))
wrap = lambda t: t if t >= 0 else t + DUR

# ------------------------------------------------------------------ the party: eight steps to a bar, one bar to a chord
B0 = TAIL - DUR; BT = (CA - B0) / 14.0                             # fourteen beats, and Holmes comes in on the fifteenth
BASS = [48, 55, 53, 55, 48, 55, 53, 55, 45, 52, 50, 57, 43, 55]; CHD = [(64, 67, 72), (65, 69, 72), (64, 67, 72), (65, 69, 72), (64, 69, 72), (62, 65, 69), (62, 67, 71)]
TUNE = [(0, 76), (0.5, 79), (1, 84), (2, 81), (2.5, 84), (3, 79), (4, 76), (4.5, 79), (5, 84), (5.5, 86), (6, 88), (7, 84), (8, 81), (8.5, 84), (9, 88), (10, 86), (10.5, 84), (11, 81), (12, 79), (12.5, 83), (13, 86)]
for k in range(14):
    t_ = B0 + k * BT; q = 0.55 if T('one') - 0.2 < t_ < TE('one') else 1.0; put(music, wrap(t_), mix_(pluck(mtof(BASS[k]), 0.4, 0.5), 0.5 * low(BASS[k] - 12, 0.25, 0.01)), 0.1 * q, -0.2); put(music, wrap(t_ + 0.5 * BT), mix_(*[pluck(mtof(m), 0.2, 0.5) for m in CHD[k // 2]]), 0.05 * q, 0.25)
for b, m in TUNE:
    t_ = B0 + b * BT; soft = 0.28 if T('one') - 0.1 < t_ < TE('one') else 1.0; put(music, wrap(t_), mix_(musicbox(mtof(m), 0.7), 0.4 * bell(mtof(m + 12), 0.4)), 0.085 * soft, 0.1)

# ------------------------------------------------------------------ this man lies about everything
sneak(T('careful') + 0.02, CB - 0.05, -2, 0.045, 0.42); put(music, CA, low(36, 1.0, 0.05, 0.4), 0.05)
put(sfx, BITE - 0.02, squish(), 0.05, 0.4); put(sfx, BITE + 0.02, munch(), 0.12, 0.4)
def chewing(a, b, g=0.07, pan=0.0):
    t_ = a
    while t_ < b: put(sfx, t_, norm(band(noise(0.09), 200, 1100) * env(0.09, 0.01, curve=5)), g * rng.uniform(0.7, 1), pan); put(sfx, t_ + 0.03, pop(260, 170, 0.06), g * 0.7, pan); t_ += 1 / 3.1
chewing(BITE + 0.3, CB, 0.04, 0.4)
chord(CB, (60, 63, 66), 0.05, 0.4); pz(TE('donot') + 0.05, 67, 0.05); pz(TE('donot') + 0.17, 61, 0.06)
put(music, CC, mix_(piano(mtof(36), 1.4, 0.5), 0.6 * piano(mtof(48), 1.2, 0.4)), 0.13); pz(T('cake') + 0.5, 72, 0.04)
chewing(CD + 0.02, T('nocake') - 0.05, 0.13); put(sfx, T('nocake') - 0.12, pop(320, 140, 0.1), 0.12)
[put(music, TE('nocake') + 0.02 + 0.09 * k, musicbox(mtof(m), 0.6), 0.05) for k, m in enumerate((84, 88))]
chord(CE, (38, 50, 57, 62, 65), 0.1, 0.8); [pz(CE + 0.3 + 0.14 * k, 50 + (k % 2) * 1, 0.03, 0.2) for k in range(int((TE('bday') - CE - 0.3) / 0.14))]; put(sfx, T('bday') + 1.72, munch(), 0.12, -0.3); chewing(T('bday') + 1.95, CF, 0.05, -0.3)
# he said I could: ask him
for m, g in ((38, 0.05), (50, 0.03), (57, 0.022), (62, 0.018)): put(music, CF, low(m, CG - CF, 0.3, 0.25), g)
put(sfx, T('could') + 0.5, creak(0.4), 0.05, 0.3); put(sfx, FLOP, creak(0.3), 0.09, 0.3); put(sfx, FLOP + 0.2, mix_(thump(120, 0.16), 0.5 * wood(420)), 0.26, 0.3); put(sfx, FLOP + 0.21, boing(150, 0.5), 0.05, 0.3); put(sfx, FLOP + 0.1, crowd_gasp(0.3), 0.05, 0.1)

# ------------------------------------------------------------------ just believe the opposite: a small game show
def groove(t0, t1, up=0, g=1.0, bpm=126, hat=True):
    b = 60 / bpm; k = 0; W = (0, 0, 7, 9, 10, 9, 7, 5)
    while t0 + k * b < t1 - 0.06:
        t_ = t0 + k * b; put(music, t_, mix_(pluck(mtof(45 + up + W[k % 8]), 0.34, 0.5), 0.5 * low(33 + up + W[k % 8], 0.2, 0.01)), 0.1 * g, -0.15)
        if k % 2: snapf(t_, 0.05 * g, 0.35); put(music, t_, mix_(*[pluck(mtof(m + up), 0.16, 0.5) for m in (69, 72, 76)]), 0.035 * g, 0.3)
        if hat: put(sfx, t_ + b / 2, click(1600, 0.02), 0.03 * g, -0.3)
        k += 1
groove(T('perfect') + 0.02, L1 - 0.02, 0, 0.62); put(sfx, WD('perfect', 'opposite') - 0.02, whoosh(0.24, 250, 1700, 0.5), 0.09, 0.1); pz(WD('perfect', 'opposite') + 0.2, 81, 0.06)
for i, (a, b, w0) in enumerate(((L1, W1, W1), (L2, W2, W2), (L3, W3, W3))):
    groove(a + 0.02, b, 2 * i, 0.6); end = (L2, L3, TWO0)[i]; groove(b + 0.02, FL[i] - 0.1, 2 * i, 0.42, hat=False)
    put(sfx, w0 - 0.02, pop(300, 700, 0.08), 0.12); put(sfx, w0 + 0.03, thwack(), 0.07)                                           # the card lands
    put(sfx, FL[i] - 0.02, whoosh(0.3, 250, 2000, 0.5), 0.13); [put(music, FL[i] + 0.15 + 0.07 * k, mix_(bell(mtof(m + 2 * i), 0.9), 0.5 * marimba(mtof(m + 2 * i - 12), 0.4)), 0.07, -0.2 + 0.2 * k) for k, m in enumerate((72, 76, 79))]   # and turns over
    chewing(FL[i] + 0.42, end, 0.07 if i < 2 else 0.0)
numbers(0, 0.1, base=(60, 62, 64, 65, 67, 69))
for a, ns in ((L2, (1, 4)), (L3, (3,)), (LC, (6,))):
    for n in ns: put(sfx, a + 0.1 + 0.05 * n, mix_(thump(110, 0.12), 0.7 * thwack()), 0.17, -0.3 + 0.1 * n); put(music, a + 0.12 + 0.05 * n, pluck(mtof(50 - n % 3), 0.3, 0.5), 0.06)
[put(music, W3 + 0.9 + 0.09 * k, pluck(mtof(m), 0.25, 0.6), 0.05) for k, m in enumerate((74, 78, 81, 86))] if W3 + 0.9 + 0.36 < FL[2] else None

# ------------------------------------------------------------------ is it two, or five? are you stuck?
chord(TWO0 + 0.04, (45, 57, 60, 64), 0.07, 0.8); groove(T('two') + 1.02, ST0 - 0.1, 5, 0.45, hat=False); put(music, WD('two', 'is') + 0.3, musicbox(mtof(76), 0.8), 0.05, -0.4); put(music, WD('two', 'or') + 0.12, musicbox(mtof(69), 0.8), 0.05, 0.4)
sneak(ST0 + 0.05, T('areyou') - 0.02, 0, 0.045, 0.36); put(sfx, YOU - 0.04, whoosh(0.2, 250, 1500, 0.7), 0.07); chord(YOU + 0.06, (33, 45, 51, 57, 60), 0.1, 0.9)
countdown(root=40, g=1.3); [put(music, C['COUNT'][0] + 2.42 + 0.16 * k, bell(mtof(m), 0.6), 0.035, -0.2 + 0.4 * k) for k, m in enumerate((88, 91))]; comment_(T('always') - 0.05, root=45); signs()
put(music, T('always') + 0.02, mix_(*[musicbox(mtof(m), 1.4) for m in (72, 76, 79)]), 0.035); [put(music, T('always') + 0.5 + 0.35 * k, musicbox(mtof(m), 0.9), 0.03) for k, m in enumerate((79, 77, 76, 74, 72))]

# ------------------------------------------------------------------ from the beginning
put(music, BG0, low(43, TAIL - BG0 - 0.05, 0.1, 0.1), 0.055); [pz(BG0 + 0.06 + 0.2 * k, 55 + 2 * k, 0.03 + 0.005 * k, 0.25) for k in range(6)]
for k in range(4): put(sfx, BG0 + 0.12 + 0.13 * k, squeak(0.09, 700 + 90 * (k % 2), 1000 + 90 * (k % 2)), 0.03, 0.4); put(sfx, BG0 + 0.12 + 0.13 * k, whoosh(0.1, 300, 1300, 0.5), 0.035, 0.4)
put(sfx, TAIL + 0.02, bell(mtof(96), 0.7), 0.02, 0.1)
finish()
