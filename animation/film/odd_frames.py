#!/usr/bin/env python3
"""Find single broken frames in a rendered film.

    python3 film/odd_frames.py s7e18 [last_frame]

The software renderer can lose one big triangle (a wall, a floor) for one frame, sometimes two. In the film that is a flash.
A frame is odd when it differs from both its neighbours while the neighbours agree with each other. Moving hands and doors
are odd too, usually for several frames in a row. So this lists the frames that are odd alone or in pairs, and the frames
inside a longer run that stand out from it. Look at every one that covers more than about 2% of the picture.

The cure for a broken frame is film/one_frame.cjs: draw the same moment a few milliseconds later.
"""
import os
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FILM = sys.argv[1] if len(sys.argv) > 1 else 'film'
FRAMES = os.path.join(ROOT, FILM, 'frames')
STEP = 60          # frames per piece of work
LEVEL = 22         # how far a pixel must jump and come back, out of 255
SHARE = 0.0025     # how much of the picture has to do it


def small(i):
    im = Image.open(os.path.join(FRAMES, f'f_{i:05d}.jpg'))
    im.draft('RGB', (270, 480))
    return np.asarray(im.convert('RGB').resize((135, 240), Image.BOX), np.int16)


def piece(span):
    first, end, count = span
    lo = max(0, first - 1)
    got = [small(i) for i in range(lo, min(count, end + 2))]
    out = []
    for i in range(max(1, first), min(count - 1, end)):
        for wide in (1, 2):                       # the fault can last one frame or two
            if i + wide >= count:
                continue
            before, here, there, after = got[i - 1 - lo], got[i - lo], got[i + wide - 1 - lo], got[i + wide - lo]
            jump = np.minimum(np.abs(before - here), np.abs(there - after)) - np.abs(before - after)
            bad = jump.max(2) > LEVEL
            share = float(bad.mean())
            if share > (SHARE if wide == 1 else 0.02):
                ys, xs = np.where(bad)
                out.append((i, share, (int(xs.min() * 8), int(xs.max() * 8 + 8), int(ys.min() * 8), int(ys.max() * 8 + 8)), wide))
                break
    return out


def main():
    if not os.path.isdir(FRAMES):
        sys.exit(f'no frames in {FRAMES}')
    count = int(sys.argv[2]) + 1 if len(sys.argv) > 2 else len([n for n in os.listdir(FRAMES) if n.startswith('f_')])
    gone = [i for i in range(count) if not os.path.exists(os.path.join(FRAMES, f'f_{i:05d}.jpg'))]
    if gone:
        sys.exit(f'{FILM}: not finished, {len(gone)} frames are missing, the first is {gone[0]}')
    with Pool(3) as pool:
        found = [x for part in pool.map(piece, [(k, min(count, k + STEP), count) for k in range(0, count, STEP)]) for x in part]
    runs = []
    for x in found:
        if runs and x[0] - runs[-1][-1][0] <= 3:
            runs[-1].append(x)
        else:
            runs.append([x])
    show = [x for r in runs if len(r) <= 2 for x in r]
    for r in (r for r in runs if len(r) > 2):
        for x in r:
            near = [y[1] for y in r if y is not x and abs(y[0] - x[0]) <= 3]
            if x[1] > 0.04 and near and x[1] > 2.5 * max(near):
                show.append(x)
    print(f'{FILM}: {count} frames, {len(show)} to look at, {len(found) - len(show)} more that are movement')
    for i, share, (x0, x1, y0, y1), wide in sorted(show, key=lambda x: -x[1]):
        print(f'  frame {i}{" and the next" if wide == 2 else ""} at {i / 30:.2f} s: {share * 100:.1f}% of the picture, across {x0}-{x1}, down {y0}-{y1}' + ('   <- look at this one' if share > 0.02 else ''))


if __name__ == '__main__':
    main()
