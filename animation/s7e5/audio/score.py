#!/usr/bin/env python3
"""The Only Witness, case 5 (The Puppet): music and sound.    python3 s7e5/audio/score.py  ->  s7e5/audio/bed.wav

A music box that somebody has left running, in F sharp minor, in three. Everything the puppet does is made of wood: his eyelids, his jaw, his neck.
For two seconds there is a theatre, a waltz in the major and an audience; and then there is a clock, and nobody is clapping.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
W1, H1, P1, ST, DD, W2, LN, C0, CTA0, WP, HL, TAIL, TURN, BACK, WHO, WICK, BLINKS = (C[k] for k in ('W1', 'H1', 'P1', 'ST', 'DD', 'W2', 'LN', 'C0', 'CTA0', 'WP', 'HL', 'TAIL', 'TURN', 'BACK', 'WHO', 'WICK', 'BLINKS'))
W_ = lambda t: t if t >= 0 else t + DUR
def box(t_, m, g=0.05, pan=0.15, d=1.5): put(music, W_(t_), norm(musicbox(mtof(m), d)), g, pan)
def tune(t0, t1, seq, beat, g=0.05, bend=0):
    for i, m in enumerate(seq):
        if t0 + i * beat < t1 - 0.05 and m: box(t0 + i * beat, m + bend, g * (1.0 if i % 3 == 0 else 0.8), 0.15 if i % 2 else -0.05)
def waltz(t0, t1, beat, bars, g=0.045):                             # one low, two soft
    t_, k = t0, 0
    while t_ < t1 - 0.1:
        lo, ch = bars[k % len(bars)]; bass(t_, lo, 0.1 * g / 0.045, beat * 1.3)
        for q in (1, 2):
            if t_ + q * beat < t1 - 0.05: notes(t_ + q * beat, ch, g * 0.62, 0.7, 0.004)
        t_ += 3 * beat; k += 1
def knock(t_, f=700, g=0.05, pan=0.0): put(sfx, W_(t_), mix_(wood(f), thump(f * 0.32, 0.05) * 0.7), g, pan)      # wood on wood
def lids(t_, g=0.05): knock(t_, 1250, g); knock(t_ + 0.1, 980, g * 0.7)
def clock(t0, t1, g=0.06, p=0.5):
    for i in range(int((t1 - t0) / p) + 1):
        if t0 + i * p < t1: put(sfx, t0 + i * p, tick(i % 2 == 0), g, 0.35)
def clap(): f0 = rng.uniform(620, 980); return norm(mix_(band(noise(0.045), f0 * 0.7, f0 * 1.5) * env(0.045, 0.001, curve=7), thump(rng.uniform(190, 260), 0.03) * 0.35))
BEAT, MEL = 0.52, (85, 83, 81, 80, 81, 78, 77, 78, 80, 81, 83, 85)
# in the dark, at you
hold(W_(TAIL - DUR), W1 + 0.1, (30, 42, 49), 0.042, 0.3, 0.3); tune(0.06, W1, MEL, BEAT, 0.05); clock(0.3, W1, 0.022, 0.52)
[lids(b, 0.055) for b in BLINKS if b < W1 or P1 < b < ST or DD < b < W2]; put(sfx, 0.52, creak(0.55), 0.035, 0.1); knock(2.1, 900, 0.05); note(WD('butler', 'butler') + 0.03, 54, 0.06, 1.8); note(WD('butler', 'butler') + 0.03, 59, 0.04, 1.8)
# a clear statement
waltz(W1 + 0.02, H1, 0.44, ((42, (57, 61, 66)), (37, (56, 59, 65))), 0.045); [put(sfx, WD('finally', 'a') + 0.12 + 0.07 * i, click(rng.uniform(1500, 2100), 0.012), 0.018, -0.2) for i in range(6)]
# that is a puppet
put(sfx, H1, thump(60, 0.3), 0.1); note(H1 + 0.03, 42, 0.07, 2.0); clock(H1 + 0.12, P1, 0.035); note(WD('ispup', 'puppet') + 0.02, 53, 0.06, 1.6); note(WD('ispup', 'puppet') + 0.02, 59, 0.045, 1.6)
# who are you calling a puppet?
s = T('calling') - 0.02; knock(s - 0.03, 520, 0.13); knock(s + 0.07, 760, 0.05); hold(P1, ST + 0.05, (41, 47, 53), 0.032, 0.05, 0.2, 0.5); box(s + 0.05, 84, 0.045); box(s + 0.05, 85, 0.045); knock(WD('calling', 'you') + 0.12, 300, 0.07, -0.1)
# an hour ago: a theatre, in the major
put(sfx, ST, thump(54, 0.35), 0.11); waltz(ST + 0.03, DD - 0.02, 0.36, ((45, (61, 64, 69)), (40, (59, 62, 68))), 0.032); tune(ST + 0.03, DD, (88, 85, 81, 83, 80, 76, 81), 0.36, 0.027)
for i in range(120): put(sfx, float(rng.uniform(ST + 0.02, DD - 0.05)), clap(), 0.0075 + 0.0075 * float(rng.random()), float(rng.uniform(-0.8, 0.8)))
# and now: a clock
put(sfx, DD, thump(44, 0.7), 0.17); clock(DD + 0.1, W2, 0.055); hold(DD + 0.05, W2 + 0.1, (30, 42), 0.032, 0.4, 0.3); put(sfx, TURN, creak(0.42), 0.085, -0.2); knock(TURN + 0.42, 420, 0.07, -0.2); put(sfx, BACK, creak(0.32), 0.07, -0.2); knock(BACK + 0.34, 520, 0.1, -0.2)
box(BACK + 0.4, 85, 0.05, 0.1, 2.0); box(BACK + 0.62, 84, 0.05, 0.1, 2.0)
# then who is talking?
hold(W2, LN + 0.1, (42, 48, 54, 61), 0.02, 0.25, 0.3, 0.6); [heart(t_, 0.078) for t_ in (W2 + 0.1, W2 + 0.95)]; box(WD('talking', 'talking') + 0.03, 77, 0.032, 0.1, 2.0); clock(W2 + 0.1, LN, 0.022)
# five of them, and a watch
put(sfx, LN, thump(50, 0.5), 0.13); numbers(0, 0.06, (66, 69, 73, 76, 78)); note(LN + 0.02, 42, 0.07, 1.6)
countdown(42, 0.78, 0.45)
# the call, and he is still on that arm
comment_(WP - 0.05, 42, 0.58); signs(); knock(T('right') + 0.07, 640, 0.05, 0.1); knock(T('wrong') + 0.22, 640, 0.045, 0.1); knock(WD('wrong', 'watson') + 0.04, 560, 0.05, 0.1)
# in his ear
put(sfx, WP, thump(56, 0.3), 0.08); tune(WP + 0.08, WHO - 0.1, (78, 77, 78), 0.4, 0.035); knock(WHO - 0.12, 480, 0.12, -0.2); note(T('said') + 0.02, 47, 0.06, 1.5); note(WD('said', 'that') + 0.02, 53, 0.055, 1.6); clock(WHO + 0.3, HL, 0.035); lids(BLINKS[-1], 0.05)
# ask him one more time
hold(HL, W_(TAIL - DUR) + 0.12, (30, 42, 49), 0.042, 0.3, 0.12); tune(HL + 0.1, TAIL, (73, 77, 78), 0.44, 0.04); put(sfx, WICK, mix_(click(900, 0.02), band(noise(0.22), 180, 760) * env(0.22, 0.02, curve=5) * 0.6), 0.06, 0.2); put(sfx, TAIL, thump(48, 0.3), 0.07)
finish()
# the library writes every bed as loud as it will go; this one is quieter than that all the way through, because the voices are quiet people
import soundfile as sf
P_ = os.path.join(HERE, 'bed.wav'); x_, sr_ = sf.read(P_); sf.write(P_, x_ * 0.68, sr_, subtype='PCM_16')
