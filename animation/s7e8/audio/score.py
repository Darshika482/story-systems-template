#!/usr/bin/env python3
"""The Only Witness, case 8 (The Interpreter): music and sound.    python3 s7e8/audio/score.py  ->  s7e8/audio/bed.wav

One nylon guitar, one habanera bass, D minor, dark and dry: that is the lady, and she is telling the truth.
Whenever Mr. Reed opens his mouth somebody puts on another record. A garden gets a silent film waltz, two bars of it, with a harp. A lift gets lift music.
The lift music is the Habanera out of Carmen (1875, nobody's property any more), on a music box, very politely, for four passengers.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); exec(open(os.path.join(HERE, '../../witness/score_lib.py')).read())
SNAP, SHUT, FIRES, C2, C2B, C3, GD, C5, C6, GH, C8, C9, C10, C11, SWING, BOXP, C12, LF, OPEN0, OPEN1, EAR, HOOF, C14, LN, AL, LC, CTA0, TH, E0, TAIL, C0 = (C[k] for k in ('SNAP', 'SHUT', 'FIRES', 'C2', 'C2B', 'C3', 'GD', 'C5', 'C6', 'GH', 'C8', 'C9', 'C10', 'C11', 'SWING', 'BOXP', 'C12', 'LF', 'OPEN0', 'OPEN1', 'EAR', 'HOOF', 'C14', 'LN', 'AL', 'LC', 'CTA0', 'TH', 'E0', 'TAIL', 'C0'))
W_ = lambda t: t if t >= 0 else t + DUR

# ------------------------------------------------------------------ the guitar
def nylon(f, d=1.3, soft=0.62):                                     # a gut string, plucked over the hole with a thumb. No fingernail in it
    t = tt(d); x = np.zeros_like(t)
    for k in range(1, 14):
        fk = f * k * (1 + 0.00012 * k * k)
        if fk > 4200: break
        x += np.sin(np.pi * k * 0.27) / k * soft ** (0.55 * (k - 1)) * np.sin(2 * np.pi * fk * t) * np.exp(-(1.5 + 0.85 * k + f / 420) * t)
    b = np.sin(2 * np.pi * 104 * t) * np.exp(-26 * t) * 0.16 + np.sin(2 * np.pi * 212 * t) * np.exp(-34 * t) * 0.1
    return (x + b) * np.minimum(1, t / 0.0035) * np.minimum(1, (d - t) / 0.06)
def gt(t_, m, g=0.09, d=1.3, pan=0.12): put(music, t_, nylon(mtof(m), d), g, pan)
def strum(t_, ms, g=0.06, sp=0.014, d=1.2, pan=0.12): [gt(t_ + i * sp, m, g * (0.85 + 0.15 * (i == len(ms) - 1)), d, pan) for i, m in enumerate(ms)]
def rasg(t_, ms, g=0.055, step=0.062, last=0.8):                    # four fingers, one after the other, and then the thumb
    for k in range(4): strum(t_ + k * step, ms if k % 2 == 0 else ms[::-1], g * (0.4 + 0.15 * k), 0.006, 0.16)
    strum(t_ + 4 * step, ms, g, 0.008, last)
def cajon(t_, g=0.12, hi=False, pan=-0.15): put(sfx, t_, norm(mix_(thump(150 if hi else 82, 0.09 if hi else 0.17), wood(420 if hi else 260) * (0.45 if hi else 0.2))), g, pan)
DM, AF, GMB, BB = (50, 57, 62, 65), (45, 52, 58, 61), (43, 50, 58, 62), (46, 53, 58, 62)
def habanera(t0, t1, prog, bpm=112, g=1.0, chords=True):            # long, short, long, long. Everybody's hips know the rest
    b, k = 60 / bpm, 0
    while t0 + k * 2 * b < t1 - 0.05:
        r, ch = prog[k % len(prog)]; s = t0 + k * 2 * b
        for q, iv, v in ((0, 0, 1.0), (0.75, 7, 0.62), (1.0, 12, 0.8), (1.5, 7, 0.7)):
            if s + q * b < t1 - 0.06: bass(s + q * b, r + iv, 0.105 * g * v, 0.5)
        if chords:
            for q, v in ((0.5, 0.7), (1.0, 0.45), (1.5, 0.8)):
                if s + q * b < t1 - 0.06: strum(s + q * b, ch[1:], 0.022 * g * v, 0.009, 0.42, 0.25)
        k += 1
HAB = ((38, DM), (33, AF), (38, DM), (43, GMB), (33, AF), (38, DM))

# ------------------------------------------------------------------ the other records
def fiddles(t0, t1, ms, g=0.05, a=0.12, r=0.3): put(music, t0, strings(ms, t1 - t0, a, r, 0.0, 1.55), g, -0.15); 
def waltz(t0, t1, bars, g=1.0):                                     # moonlight, a rose, a lady who cannot wait to stab somebody
    b = 0.315; k = 0
    [put(music, t0 + 0.028 * i, pluck(mtof(m), 1.0, 0.42), 0.026 * g, -0.4 + 0.08 * i) for i, m in enumerate((58, 62, 65, 70, 74, 77, 82, 86))]
    for (bs, ch, mel) in bars:
        s = t0 + k * 3 * b
        if s >= t1 - 0.05: break
        bass(s, bs, 0.085 * g, 0.55); [chord(s + j * b, ch, 0.026 * g, 0.3, 0.4) for j in (1, 2) if s + j * b < t1 - 0.06]
        for (q0, q1, m) in mel:
            if s + q0 * b < t1 - 0.08: fiddles(s + q0 * b - 0.03, min(t1 + 0.02, s + q1 * b + 0.06), (m, m - 12), 0.05 * g, 0.09, 0.16)
        k += 1
    fiddles(t0, t1 + 0.03, tuple(m for m in bars[0][1]), 0.02 * g, 0.2, 0.2)
def clop(t_, g=0.1, pan=0.0, f=620): put(sfx, t_, norm(mix_(wood(f), wood(f * 0.62) * 0.8, thump(150, 0.06) * 0.7)), g, pan)
def snort(t_, g=0.05, pan=0.0, d=0.34):                             # a horse, commenting. Low and loose, and no louder than it has to be
    t = tt(d); x = band(noise(d), 130, 620) * (0.55 + 0.45 * np.sin(2 * np.pi * 23 * t * (1 - 0.35 * t / d))); put(sfx, t_, norm(x * np.minimum(1, t / 0.02) * np.exp(-7 * t)), g, pan)
def fanribs(t_, up=True, g=0.05, n=13, d=0.16):                      # thirteen sticks and a piece of silk
    for i in range(n): put(sfx, t_ + d * (i / (n - 1)) ** (0.8 if up else 1.2), norm(mix_(click(1250 + 40 * i if up else 1750 - 40 * i, 0.012) * 0.6, wood(980) * 0.4)), g * (0.55 + 0.45 * i / n), -0.2 + 0.03 * i)
    put(sfx, t_, swish(0.2), g * 0.55, -0.1)

# ------------------------------------------------------------------ the witness. A fan, a guitar, and the name of the murderer
gt(0.02, 38, 0.1, 1.5); gt(0.02, 50, 0.05, 1.4); fanribs(SNAP - 0.04, True, 0.075); strum(0.44, (57, 62, 65, 69), 0.05, 0.022, 0.9); cajon(0.02, 0.1); cajon(0.72, 0.075, True); gt(0.72, 58, 0.055, 0.5); gt(0.86, 57, 0.055, 0.5)
fanribs(SHUT - 0.02, False, 0.05, 10, 0.09); [(cajon(f - 0.02, 0.11), put(sfx, f - 0.05, swish(0.18), 0.035, -0.35)) for f in FIRES]
gt(TE('ella') + 0.02, 45, 0.07, 0.7); gt(TE('latres') + 0.02, 46, 0.065, 0.6); rasg(TE('mujer') - 0.04, AF, 0.05, 0.05, 1.0); bass(TE('mujer') + 0.16, 33, 0.1, 0.9)
# two gentlemen, listening politely
habanera(C2 + 0.12, C3 - 0.12, HAB[:2], 112, 0.5, False); gt(WD('english', 'no') + 0.02, 58, 0.045, 0.8); gt(WD('english', 'english') + 0.02, 57, 0.05, 1.0); gt(WD('speak', 'spanish') + 0.03, 61, 0.05, 0.7); gt(TE('speak') + 0.03, 62, 0.055, 0.8)
# and somebody kind. It is the same tune, only now it is smiling
strum(C3 + 0.03, (50, 57, 62, 66), 0.045, 0.02, 1.3); [gt(WD('happily', 'happily') + 0.62 + i * 0.13, m, 0.032, 0.9, 0.3) for i, m in enumerate((74, 73, 71))]; habanera(C3 + 0.14, GD - 0.12, ((38, (50, 57, 62, 66)), (33, (45, 52, 61, 64))), 112, 0.6, False)
WZ = ((46, (62, 65, 70), ((0, 1.6, 74), (1.6, 3.0, 77))), (41, (60, 65, 69), ((0, 2.0, 81), (2.0, 3.0, 79))), (46, (62, 65, 70), ((0, 3.0, 82),)))
waltz(GD, C5 - 0.02, WZ, 0.9)
# the record stops, because she has heard what he said
put(sfx, C5 - 0.015, wood(300), 0.09); gt(TE('verde') + 0.01, 57, 0.04, 0.4); [put(sfx, T('nono') + d_, swish(0.16), 0.03, p) for d_, p in ((0.02, -0.4), (0.26, 0.0), (0.48, -0.4))]
habanera(C6 + 0.02, GH - 0.06, HAB[:2], 112, 0.62, False); cajon(T('tres') - 0.03, 0.085); cajon(WD('tres', 'la') + 0.0, 0.07, True)
waltz(GH, C8 - 0.03, WZ, 1.0); clop(GH + 0.62, 0.07, -0.5); clop(TE('horses') + 0.2, 0.085, 0.5, 560); snort(TE('horses') + 0.36, 0.06, 0.1); clop(TE('horses') + 0.62, 0.06, -0.4, 660)
# Watson takes it down
[put(sfx, C8 + 0.05 + i * 0.105, norm(band(noise(0.055), 700, 2600) * np.sin(np.pi * tt(0.055) / 0.055)), 0.02, 0.15) for i in range(12)]; [gt(C8 + 0.1 + i * 0.27, m, 0.036, 0.4, 0.3) for i, m in enumerate((50, 53, 52, 57, 50))]; put(sfx, TE('three') - 0.02, wood(1300), 0.05, 0.2)
# fifteen metres of nothing
wind(C9, C10 + 0.05, 0.04, 90, 420, 0.2, 0.25); hold(C9, C10 + 0.1, (38, 45, 57), 0.03, 0.4, 0.3); [clop(C9 + 0.2 + i * 0.19 + 0.05 * (i % 2), 0.016, 0.6, 700 + 60 * (i % 2)) for i in range(7)]; gt(WD('floor', 'fifth') + 0.03, 53, 0.045, 1.0); gt(WD('floor', 'floor') + 0.03, 45, 0.06, 1.2)
# in her ear
hold(C10, C11 - 0.05, (38, 39, 45), 0.032, 0.3, 0.2, 0.5); gt(TE('esposa') - 0.02, 51, 0.045, 0.5); gt(WD('esposa', 'favor') + 0.24, 57, 0.032, 0.5); put(sfx, C10 + 0.06, rustle(0.22), 0.012, 0.3)
# and that is what she thinks of that
rasg(C11 - 0.16, DM, 0.055, 0.045, 0.5); habanera(C11 + 0.1, C12 - 0.1, HAB, 124, 0.68); [cajon(t_, 0.06, h_) for t_, h_ in ((WD('mato', 'esposa'), False), (WD('mato', 'matado'), True), (WD('mato', 'hombre'), False))]
put(sfx, SWING - 0.1, swish(0.3), 0.075, 0.1); cajon(SWING + 0.02, 0.1); cajon(BOXP + 0.02, 0.065, True); put(sfx, BOXP - 0.04, swish(0.2), 0.04, -0.4); rasg(TE('armario') - 0.17, AF, 0.06, 0.045, 0.28); put(sfx, C12 + 0.0, wood(260), 0.08)
# a beat. Then the lift
gt(T('lift') - 0.14, 66, 0.03, 0.8, 0.3); gt(T('lift') + 0.62, 69, 0.028, 0.8, 0.3)
put(sfx, LF + 0.05, mix_(bell(1318.5, 1.3), 0.5 * bell(2637, 0.8)), 0.075, 0.1)
put(sfx, OPEN0, norm(band(noise(0.44), 70, 420) * np.sin(np.pi * tt(0.44) / 0.44) ** 0.8), 0.045); put(sfx, OPEN1 - 0.02, norm(mix_(thump(120, 0.09), wood(520) * 0.3)), 0.08)
q_ = 0.128; t_ = OPEN0 + 0.2
for (a_, m) in ((0, 74), (1, 73), (1.5, 72), (2.17, 72), (2.83, 72), (3, 71), (4, 70), (4.5, 69), (5, 69), (5.5, 69), (6, 68), (6.5, 67), (7, 65), (8, 67)):
    if t_ + a_ * q_ < C14 - 0.1: put(music, t_ + a_ * q_, norm(band(musicbox(mtof(m + 12), 0.7), 500, 4200)), 0.036, 0.15)
[put(music, t_ + a_ * q_, norm(band(vibe(mtof(m), 0.5), 200, 1800)), 0.024, -0.1) for a_, m in ((0, 50), (1.5, 57), (2, 53), (3, 57), (4, 49), (5.5, 57), (6, 55), (7, 57)) if t_ + a_ * q_ < C14 - 0.1]
clop(HOOF, 0.1, -0.45, 540); clop(HOOF + 0.11, 0.055, -0.4, 600); snort(HOOF + 0.33, 0.034, 0.25, 0.28)
# he has got it
[strum(C14 + 0.04 + d_, ch, 0.05, 0.01, 0.35) for d_, ch in ((0, (50, 57, 62, 66)),)]; habanera(T('two') + 0.05, LN - 0.05, ((38, (50, 57, 62, 66)), (33, (45, 52, 61, 64))), 124, 0.52, False)
numbers(0, 0.055, (62, 65, 69, 70, 74, 77)); bass(LN + 0.02, 38, 0.075, 0.8)
# she is telling the truth as well
hold(AL, LC, (38, 45), 0.022, 0.3, 0.3); gt(TE('allergic') + 0.03, 50, 0.05, 1.0); put(sfx, TE('allergic') + 0.1, bell(1318.5, 0.9), 0.012, 0.6)
hold(T('sowho') - 0.12, LC + 1.45, (38, 39, 45), 0.03, 0.25, 0.3, 0.4); gt(T('sowho') + 0.03, 57, 0.045, 0.8); gt(WD('sowho', 'did') + 0.03, 58, 0.05, 1.2); heart(TE('sowho') - 0.02, 0.15)
numbers(1, 0.05, (62, 65, 69, 70, 74, 77)); countdown(38, 0.95, 0.45)
comment_(TH - 0.14, 38, 0.55); signs(0.9)
# thank heavens
strum(TH + 0.03, (50, 57, 62, 66), 0.045, 0.02, 1.2); habanera(TH + 0.14, E0 - 0.2, ((38, (50, 57, 62, 66)), (33, (45, 52, 61, 64))), 112, 0.5, False); [put(sfx, TH + 0.16 + i * 0.263, rustle(0.1), 0.01, 0.05) for i in range(7)]; gt(TE('thank') + 0.02, 65, 0.05, 0.7)
hold(E0, TAIL + 0.1, (38, 45, 51), 0.034, 0.3, 0.2, 0.4); gt(WD('problem', 'one') + 0.03, 58, 0.045, 0.8); gt(WD('problem', 'problem') + 0.03, 57, 0.05, 0.9); gt(TE('problem') + 0.02, 45, 0.06, 0.5)
finish()
