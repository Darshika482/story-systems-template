#!/usr/bin/env python3
"""The Only Witness, case 1 (You): music and sound.    python3 s7e1/audio/score.py  ->  s7e1/audio/bed.wav

A waltz of ten bars on a felt piano and low strings; the first beat of the eleventh is Lord Pym hitting the floor. When Holmes winds the
murder back, the same waltz runs backwards, and then again at the speed of the replay, so it is slower and lower. Its first bar begins in
the last half second of the film, which is why the loop has no seam.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
FA, FB, HIN, TIP, UNTIP, HOUT, GRAB, SIP, GULP, HIC, FALL, THUD, CUT1, BUT, YOU, REW0, REW1, FA2, FB2, SLOW, LINE0, CTA0, TAIL, MURD, POINTS = (C[k] for k in ('FA', 'FB', 'HIN', 'TIP', 'UNTIP', 'HOUT', 'GRAB', 'SIP', 'GULP', 'HIC', 'FALL', 'THUD', 'CUT1', 'BUT', 'YOU', 'REW0', 'REW1', 'FA2', 'FB2', 'SLOW', 'LINE0', 'CTA0', 'TAIL', 'MURD', 'POINTS'))

# the waltz, in D minor
BARS = 10; B0 = TAIL - DUR; BT = (THUD - B0) / (3 * BARS)
CH = [(38, (57, 62, 65)), (38, (57, 60, 65)), (43, (58, 62, 67)), (45, (57, 61, 64)), (38, (57, 62, 65)), (46, (58, 62, 65)), (43, (58, 62, 67)), (45, (57, 61, 67)), (38, (57, 62, 65)), (44, (56, 59, 65))]
ME = [(77, 76, 77), (81, 79, 77), (74, 77, 82), (81, 79, 76), (77, 81, 86), (86, 84, 82), (79, 82, 86), (85, 82, 79), (77, 81, 86), (88, 86, 83)]
for b in range(BARS):
    t0 = B0 + 3 * b * BT; hold(t0 if t0 >= 0 else t0 + DUR, (t0 if t0 >= 0 else t0 + DUR) + 3 * BT + 0.25, (CH[b][0], *CH[b][1][:2]), 0.03, 0.5, 0.45, 0.5 if b >= 8 else 0.0)
    for k in range(3):
        t_ = B0 + (3 * b + k) * BT; sick = max(0.0, (t_ - GULP + 0.1)) * 0.5; w = t_ if t_ >= 0 else t_ + DUR
        if k == 0: bass(w, CH[b][0], 0.1, 0.9)
        else: [note(w, m - sick, 0.026, 0.8, 0.25) for m in CH[b][1]]
        soft = 0.45 if T('watch') - 0.1 < t_ < TE('six') or T('will') - 0.1 < t_ < TE('will') else 1.0
        note(w, ME[b][k] - sick, 0.075 * soft, 1.7, 0.08)
def claps(t0, t1, g):                                               # gloved hands, politely
    for i in range(6):
        k = np.ceil(t0 * 4.2)
        while True:
            tc = 0.02 * i + (k + 0.5) / 4.2; k += 1
            if tc > t1 - 0.03 * i: break
            put(sfx, tc if tc >= 0 else tc + DUR, norm(mix_(thump(210 + 12 * i, 0.05), band(noise(0.04), 200, 900) * env(0.04, 0.001, curve=8) * 0.6)), g, -0.75 + 0.3 * i)
claps(TAIL - DUR, 1.75, 0.03); claps(T('cheers') + 0.2, TE('cheers') + 0.36, 0.035)
# back it goes, and then again, slowly
dub(max(0, FA - 0.36), THUD + 0.3, REW0, REW1 - REW0, back=True, gain=1.4, lo=100, hi=3200); src0 = FA - 0.36; dub(src0, src0 + (LINE0 - REW1) * SLOW, REW1, LINE0 - REW1, gain=0.8, lo=30, hi=2200)
put(sfx, REW0 - 0.03, latch(), 0.12); put(sfx, REW1 - 0.03, latch(), 0.12)
thunder(0.0, 0.3, 1.3); thunder(FA + 0.02, 0.24, 0.8); darkness(FA + 0.06); thunder(FB + 0.02, 0.28, 1.0); darkness(FB + 0.06); thunder(FA2 + 0.02, 0.24, 0.9); darkness(FA2 + 0.06); thunder(FB2 + 0.02, 0.34, 1.4); darkness(FB2 + 0.06)
notes(MURD + 0.05, (38, 44, 50, 56), 0.07, 1.8)                      # one of these six is a murderer
# the hand: a low string, the glass, the drops
def hand(m, g):
    hold(m(HIN) - 0.1, m(HOUT) + 0.3, (50, 51), 0.03 * g, 0.5, 0.4, 0.9); put(sfx, m(TIP) - 0.02, clink(3100), 0.022 * g, 0.5)
    for i in range(5): put(sfx, m(TIP + 0.29 + 0.12 * i), drip(), 0.075 * g, 0.5)
hand(lambda s: s, 1.0); hand(lambda s: REW1 + (s - src0) / SLOW, 1.2)
# the toast, the floor
put(sfx, GRAB + 0.15, clink(2700), 0.05, 0.4); heart(GULP + 0.08, 0.3); heart(HIC + 0.18, 0.34)
put(sfx, THUD, boom(1.8), 0.55, -0.1); put(sfx, THUD, impact(1.1), 0.24, -0.1); notes(THUD, (26, 38, 44, 50, 56), 0.09, 2.6, 0.003); put(sfx, THUD + 0.06, clink(2300), 0.05); put(sfx, THUD + 0.27, clink(2600), 0.02, 0.1); put(sfx, THUD + 0.16, crowd_gasp(0.42), 0.05)
# who did it? the butler. No
hold(CUT1, T('butler') - 0.1, (38, 45), 0.045); think(CUT1 + 0.1, T('butler') - 0.2, 50, 0.045, 0.42)
note(WD('butler', 'butler') + 0.02, 57, 0.06); note(BUT + 0.12, 50, 0.07); note(BUT + 0.12, 38, 0.07); hold(T('glass') - 0.1, T('sowere') - 0.1, (38, 45, 53), 0.036); think(T('glass') + 0.1, TE('glass'), 50, 0.036, 0.52)
hold(T('sowere') - 0.2, YOU + 0.2, (37, 38), 0.05, 0.5, 0.2, 0.8); thunder(YOU + 0.1, 0.4, 1.5); hit(YOU + 0.08, (26, 38, 44, 50), 0.085, 0.4)
hold(T('again') - 0.1, REW0, (38, 45, 53), 0.036); think(T('again') + 0.1, REW0 - 0.2, 52, 0.036, 0.46)
# five, and where is number six?
for k, t_ in enumerate(C['TICKS']): put(sfx, t_, tick(k % 2 == 0), 0.07, (-0.6, 0, -0.5, 0, 0.5)[k]); note(t_ + 0.01, (62, 65, 69, 72, 74)[k], 0.07)
hold(TE('where') - 0.5, FB2 + 0.4, (37, 38), 0.05, 0.3, 0.3, 0.8); notes(WD('where', 'six') + 0.1, (68, 74), 0.045, 1.8)
# the line-up
numbers(); hold(LINE0, C['COUNT'][0], (38, 45, 50), 0.045); bass(LINE0 + 0.02, 38, 0.14, 1.2)
countdown(g=1.15); comment_(T('sure') - 0.15); signs()
put(sfx, T('sure') - 0.12, thump(52, 0.5), 0.16); hold(T('sure') - 0.12, TAIL - 0.12, (38, 44), 0.05, 0.3, 0.1, 0.6); note(TE('sure') - 0.05, 74, 0.04, 1.2)
darkness(TAIL - 0.2)
finish()
