#!/usr/bin/env python3
"""The Only Witness, case 19 (Play It Again): music and sound.    python3 s7e19/audio/score.py  ->  s7e19/audio/bed.wav

The witness is a piano, so the piano is recorded properly: real partials, a hammer, two strings that do not quite agree. It is heard three times.
The teacher plays B, E, A. The pub gets the same three on an instrument that has had beer in it. Watson plays the red keys from left to right, which is
A, B, E, and nobody remarks on it. There is almost no other music near any of the three, because everybody in the film is listening.
In the bedroom it is only in his head, very small, and it will not stop.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
CB, CC, CD, CD2, CE, CF, CH, CI, CJ, CK, CL, LC, CTA0, E0, E1, TAIL, C0, CRASH, TSS = (C[k] for k in ('CB', 'CC', 'CD', 'CD2', 'CE', 'CF', 'CH', 'CI', 'CJ', 'CK', 'CL', 'LC', 'CTA0', 'E0', 'E1', 'TAIL', 'C0', 'CRASH', 'TSS'))
FIRST, AGAIN, PUBN = C['FIRST'], C['AGAIN'], C['PUBN']; W_ = lambda t: t if t >= 0 else t + DUR
def grand(m, d=2.4, bright=1.0, detune=0.35, B=0.00035):
    f = mtof(m); t = tt(d); x = np.zeros(len(t)); r = np.random.default_rng(m)
    for c, g in ((-detune, 1.0), (detune, 0.9)):
        for n in range(1, 15):
            fn = f * 2 ** (c / 1200) * n * np.sqrt(1 + B * n * n)
            if fn > 7000: break
            a = g * (1.0 if n == 1 else 0.78 / n ** (1.5 - 0.35 * bright)) * abs(np.sin(np.pi * n / 7.6)) ** 0.5; fast = np.exp(-t * (2.2 + 0.55 * n)); slow = np.exp(-t * (0.55 + 0.13 * n)); x += a * np.sin(2 * np.pi * fn * t + r.random() * 6.28) * (0.55 * fast + 0.45 * slow)
    h = band(noise(0.05), 180, 1500) * env(0.05, 0.0006, curve=9); x = norm(x); x[:len(h)] += 0.16 * norm(h); x *= np.minimum(1, t / 0.0018) * np.minimum(1, (d - t) / 0.12).clip(0, 1); return norm(x)
def tonk(m, d=1.5): return norm(mix_(grand(m, d, 1.35, 7.0, 0.0006), 0.5 * grand(m, d, 1.35, 13.0, 0.0006), 0.10 * np.pad(wood(700), (0, 10))))
def play(buf, ts, fn, g, pan=0.0): [put(buf, t_, fn(m), g * (1.08 if i == 2 else 1.0), pan + 0.05 * (i - 1)) for i, (m, t_) in enumerate(ts)]
# three notes, in the dark. Then all the others
play(sfx, FIRST, lambda m: grand(m, 2.2), 0.30); put(sfx, 0.0, boom(1.3, 58, 34), 0.07)
r_ = np.random.default_rng(5); [put(sfx, CRASH + 0.035 * r_.random(), grand(m, 1.5, 0.8), 0.085, -0.3 + 0.08 * i) for i, m in enumerate((36, 38, 41, 67, 68, 69, 71, 72, 73, 74, 76))]; put(sfx, CRASH, thump(70, 0.3), 0.2); put(sfx, CRASH + 0.01, wood(300), 0.06)
# he knows this one
bass(T('know') - 0.03, 35, 0.07, 0.6); bass(WD('know', 'one') - 0.02, 40, 0.07, 0.8)
hold(CC, CD + 0.05, (28, 40, 47), 0.036, 0.2, 0.2, 0.3); bass(WD('dead', 'dead') - 0.02, 28, 0.11, 1.4); note(WD('dead', 'dead') + 0.02, 52, 0.03, 1.8)
hold(CD, CD2 + 0.05, (28, 40, 46), 0.036, 0.2, 0.15, 0.5); bass(CD + 0.06, 28, 0.08, 1.0); hold(CD2, CE - 0.06, (28, 40, 47, 52), 0.04, 0.12, 0.06, 0.6); heart(CD2 + 0.1, 0.12); heart(CD2 + 0.95, 0.12)
# the Four Feathers: a bass, a glass, and then a silence with six people in it
put(sfx, CE, thump(110, 0.14), 0.05); walk(CE + 0.03, CF - 0.1, 28, 118, 0.62); put(sfx, CE + 0.5, clink(1900), 0.018, 0.5); put(sfx, CE + 1.45, clink(1650), 0.016, -0.5)
play(sfx, [(m, t_) for m, t_ in zip((59, 64, 57), PUBN)], tonk, 0.17); put(sfx, PUBN[2] + 0.5, creak(0.3), 0.02, 0.4)
[put(music, k, felt(mtof(m), 0.9), 0.02) for k, m in zip(C['NODS'], (59, 64, 57))]
# "Dee!"
hit(CH + 0.0, (28, 40, 47, 52), 0.028, 0.08); hold(CH, CI - 0.05, (28, 40, 46, 52), 0.03, 0.1, 0.06, 0.6); bass(WD('dee', 'it') - 0.02, 28, 0.07, 0.5); bass(WD('dee', 'was') + 0.04, 29, 0.07, 0.5); bass(TE('dee') - 0.25, 30, 0.07, 0.6)
# under a railway arch. One tap, and no opinion
hold(CI, CJ - 0.02, (28, 40), 0.03, 0.15, 0.08, 0.2); bass(CI + 0.05, 28, 0.07, 0.8)
ting = lambda d=0.5: norm(sum(a * np.sin(2 * np.pi * f * tt(d) + p_) * np.exp(-tt(d) * k) for f, a, k, p_ in ((523, 0.5, 9, 0), (811, 0.6, 8, 1), (1247, 0.7, 9, 2), (1733, 0.6, 11, 3), (2210, 0.45, 13, 4), (2891, 0.3, 17, 5), (3480, 0.18, 22, 6))) * np.minimum(1, tt(d) / 0.001)); put(sfx, TSS, ting(), 0.075, 0.45); put(sfx, TSS, wood(1500), 0.03, 0.45)
# his head is inside it
hold(CJ, CK + 0.02, (28, 35, 40, 47), 0.034, 0.25, 0.1, 0.4); put(sfx, CJ, boom(1.2, 62, 36), 0.06); bass(CJ + 0.06, 35, 0.06, 1.0); bass(WD('like', 'this') - 0.02, 40, 0.06, 0.8)
# the red ones, from left to right
play(sfx, AGAIN, lambda m: grand(m, 1.7), 0.27); put(sfx, CL - 0.22, tock(900), 0.03, 0.3)
# the concert
hold(CL, LC + 0.05, (28, 40, 47), 0.036, 0.15, 0.12, 0.4); bass(CL + 0.08, 28, 0.1, 0.9); put(sfx, CL + 0.02, thump(60, 0.25), 0.07)
put(sfx, LC, thump(52, 0.4), 0.15); hold(LC, C['COUNT'][0] + 0.05, (28, 40, 47), 0.04, 0.05, 0.2, 0.4); numbers(0, 0.055, (64, 67, 71, 74, 76)); countdown(28, 0.95, 0.45)
comment_(E0 - 0.05, 28, 0.8); signs()
# four in the morning, and it is still going
hold(E0, E1 - 0.02, (28, 40), 0.024, 0.2, 0.1, 0.1); tiny = lambda m: bell(mtof(m + 24), 0.9, ((1, 1, 4.5), (2.0, 0.2, 8), (3.0, 0.05, 12)))
for k in np.arange(E0 + 0.02, E1 - 0.55, 0.78): [put(music, k + 0.2 * i, tiny(m), 0.013, 0.35 - 0.35 * i) for i, m in enumerate((59, 64, 57))]
hold(E1, TAIL - 0.02, (28, 40, 47), 0.032, 0.12, 0.06, 0.3); bass(E1 + 0.05, 28, 0.08, 0.9); bass(WD('play', 'again') - 0.02, 35, 0.06, 0.8)
finish()
