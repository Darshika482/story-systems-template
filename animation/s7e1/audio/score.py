#!/usr/bin/env python3
"""The Only Witness, case 1 (You): music and sound.    python3 s7e1/audio/score.py  ->  s7e1/audio/bed.wav

A party waltz of ten bars; the first beat of the eleventh is Lord Pym hitting the floor. When Holmes winds the murder back, the same waltz
runs backwards, and then again at the speed of the replay, so it is slower and lower. Its first bar begins in the last half second of the
film, which is why the loop has no seam.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
FA, FB, HIN, TIP, UNTIP, HOUT, GRAB, SIP, GULP, HIC, FALL, THUD, CUT1, BUT, YOU, REW0, REW1, FA2, FB2, SLOW, LINE0, CTA0, TAIL, MURD, POINTS = (C[k] for k in ('FA', 'FB', 'HIN', 'TIP', 'UNTIP', 'HOUT', 'GRAB', 'SIP', 'GULP', 'HIC', 'FALL', 'THUD', 'CUT1', 'BUT', 'YOU', 'REW0', 'REW1', 'FA2', 'FB2', 'SLOW', 'LINE0', 'CTA0', 'TAIL', 'MURD', 'POINTS'))

# the waltz
BARS = 10; B0 = TAIL - DUR; BT = (THUD - B0) / (3 * BARS)
CH = [(41, (57, 60, 65)), (36, (58, 60, 64)), (41, (57, 60, 65)), (36, (57, 60, 65)), (43, (58, 60, 64)), (36, (58, 60, 64)), (43, (58, 62, 67)), (36, (58, 60, 64)), (41, (57, 60, 65)), (42, (57, 60, 63))]
ME = [(77, 76, 77), (79, 77, 76), (72, 77, 81), (81, 79, 77), (76, 79, 82), (82, 81, 79), (74, 79, 82), (81, 79, 76), (77, 81, 84), (83, 82, 80)]
for b in range(BARS):
    for k in range(3):
        t_ = B0 + (3 * b + k) * BT; sick = max(0.0, (t_ - GULP + 0.1)) * 0.9; t2 = t_ + (0.05 * k if b == BARS - 1 else 0); w = t2 if t2 >= 0 else t2 + DUR
        if k == 0: put(music, w, mix_(low(CH[b][0], 0.3, 0.02), 0.6 * piano(mtof(CH[b][0] + 12 - sick), 0.5)), 0.12, -0.1)
        else: put(music, w, mix_(*[piano(mtof(m - sick), 0.2, 0.5) for m in CH[b][1]]), 0.05, 0.2)
        soft = 0.42 if T('watch') - 0.1 < t_ < TE('six') or T('will') - 0.1 < t_ < TE('will') else 1.0
        put(music, w, mix_(musicbox(mtof(ME[b][k] - sick), 0.6), 0.7 * piano(mtof(ME[b][k] - sick), 0.4)), 0.095 * soft, 0.1)
def claps(t0, t1, g):
    for i in range(6):
        k = np.ceil((t0) * 4.2)
        while True:
            tc = 0.02 * i + (k + 0.5) / 4.2; k += 1
            if tc > t1 - 0.03 * i: break
            put(sfx, tc if tc >= 0 else tc + DUR, norm(mix_(thump(250 + 12 * i, 0.05), band(noise(0.04), 250, 1300) * env(0.04, 0.001, curve=8) * 0.7)), g, -0.75 + 0.3 * i)
claps(TAIL - DUR, 1.75, 0.04); claps(T('cheers') + 0.2, TE('cheers') + 0.36, 0.045)
# back it goes, and then again, slowly
dub(max(0, FA - 0.36), THUD + 0.3, REW0, REW1 - REW0, back=True, gain=1.5, lo=120, hi=4200); src0 = FA - 0.36; dub(src0, src0 + (LINE0 - REW1) * SLOW, REW1, LINE0 - REW1, gain=0.85, lo=30, hi=2600)
put(sfx, REW0 - 0.03, latch(), 0.16); put(sfx, REW0, whoosh(REW1 - REW0, 180, 1500, 0.5), 0.05); put(sfx, REW1 - 0.03, latch(), 0.16)
thunder(0.0, 0.3, 1.3); thunder(FA + 0.02, 0.24, 0.8); darkness(FA + 0.06); thunder(FB + 0.02, 0.28, 1.0); darkness(FB + 0.06); thunder(FA2 + 0.02, 0.24, 0.9); darkness(FA2 + 0.06); thunder(FB2 + 0.02, 0.34, 1.4); darkness(FB2 + 0.06)
# one of these six is a murderer: a look to the side, a look at you
for i in range(6): pz(T('six') + 0.07 * i, 62 + (i % 2) * 3, 0.03, 0.2, -0.6 + 0.24 * i)
put(music, MURD + 0.05, mix_(*[piano(mtof(m), 0.9, 0.5) for m in (38, 50, 56, 62)]), 0.085)
# the hand
def hand(m, g):
    put(sfx, m(HIN) + 0.05, whoosh(0.34, 200, 1200, 0.6), 0.03 * g, 0.6); [pz(m(HIN + 0.1 + 0.13 * k), n, 0.05 * g, 0.2, 0.6) for k, n in enumerate((63, 66, 69))]
    for i in range(5): put(sfx, m(TIP + 0.29 + 0.12 * i), drip(), 0.13 * g, 0.5)
    bubbling(m(TIP + 0.32), m(UNTIP + 0.6), 0.05 * g, 0.5); put(sfx, m(HOUT) + 0.02, whoosh(0.3, 200, 1200, 0.5), 0.025 * g, 0.7)
hand(lambda s: s, 1.0); hand(lambda s: REW1 + (s - src0) / SLOW, 1.2)
# the toast
put(sfx, GRAB + 0.15, clink(2900), 0.07, 0.4)
for i in range(3): put(sfx, SIP + 0.12 + 0.15 * i, pop(230 + 25 * i, 470 + 40 * i, 0.1), 0.2, -0.1)
put(sfx, HIC, mix_(pop(480, 1150, 0.08), 0.5 * thump(190, 0.06)), 0.24, -0.1); put(sfx, HIC + 0.05, pop(300, 620, 0.06), 0.06, 0.1)
put(sfx, FALL + 0.02, whistle(THUD - FALL - 0.02, 1150, 300), 0.045, -0.1)
put(sfx, THUD, mix_(impact(1.4), 0.7 * thump(58, 0.5)), 0.5, -0.1); chord(THUD, (36, 37, 42, 48, 54), 0.07, 0.9, 0.4); put(sfx, THUD + 0.05, clink(2600), 0.08); put(sfx, THUD + 0.24, clink(3000), 0.035, 0.1); put(sfx, THUD + 0.12, crowd_gasp(0.42), 0.12)
# so who did it? The butler! No
put(music, CUT1, low(38, 1.2, 0.3, 0.4), 0.04); pz(CUT1 + 0.05, 50, 0.05); pz(WD('who', 'who'), 57, 0.05)
[pz(T('butler') - 0.1 + 0.05 * k, m, 0.05, 0.25) for k, m in enumerate((62, 65, 69, 74))]; chord(WD('butler', 'butler') + 0.02, (62, 66, 69, 74), 0.045, 0.4)
for k in range(3): put(sfx, BUT + 0.14 + 0.285 * k, wood(620 - 60 * (k % 2)), 0.07, -0.3 if k % 2 else 0.3)
sneak(T('glass') - 0.05, TE('glass') + 0.3, 0, 0.036); put(music, T('sowere') - 0.2, low(37, YOU - T('sowere') + 0.2, 0.4), 0.05)
put(sfx, YOU - 0.02, whoosh(0.2, 250, 1600, 0.7), 0.07); thunder(YOU + 0.1, 0.46, 1.5); chord(YOU + 0.1, (38, 50, 56, 62, 68), 0.1, 1.1)
sneak(T('again') + 0.02, REW0 - 0.25, 2, 0.036, 0.4); pz(T('count') + 0.05, 74, 0.05, 0.3)
# five, and where is number six?
for k, t_ in enumerate(C['TICKS']): put(sfx, t_, pop(360 + 40 * k, 820 + 60 * k, 0.07), 0.12, (-0.6, 0, -0.5, 0, 0.5)[k]); put(music, t_ + 0.02, marimba(mtof((67, 69, 71, 72, 74)[k]), 0.6), 0.085)
put(music, TE('where') - 0.4, low(37, 0.7, 0.3, 0.1), 0.06); put(music, WD('where', 'six') + 0.1, mix_(*[musicbox(mtof(m), 1.2) for m in (68, 74)]), 0.045)
# the line-up, and everybody has a finger to point
numbers(); chord(LINE0 + 0.02, (38, 45, 50, 53), 0.06, 1.0)
for i in range(6): put(sfx, POINTS + 0.06 + 0.05 * i, whoosh(0.15, 300, 1900, 0.55), 0.06, -0.7 + 0.28 * i); put(sfx, POINTS + 0.2 + 0.05 * i, thwack(), 0.035, -0.7 + 0.28 * i)
countdown(g=1.3); comment_(T('sure') - 0.15); signs()
pz(T('heard') + 0.02, 57, 0.05); put(sfx, T('sure') - 0.12, thump(52, 0.5), 0.18); put(music, T('sure') - 0.12, low(38, TAIL - 0.2 - T('sure') + 0.12, 0.5, 0.03), 0.06); put(music, TE('sure') - 0.05, musicbox(mtof(74), 0.8), 0.04)
darkness(TAIL - 0.2)
finish()
