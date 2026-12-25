#!/usr/bin/env python3
"""Find single broken frames in a rendered film.

    python3 film/odd_frames.py s7e18 [last_frame]

The software renderer can lose one big triangle (a wall, a floor) for exactly one frame. In the film that is a flash.
A frame is odd when it differs from both its neighbours while the neighbours agree with each other. Moving hands, doors
and flickering lamps are odd too, usually for several frames in a row, so the list is split in two:

  alone     nothing else odd within three frames. Look at every one of these that covers more than about 2% of the picture.
  in a row  movement, as a rule.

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
    got = [small(i) for i in range(lo, min(count, end + 1))]
    out = []
    for i in range(max(1, first), min(count - 1, end)):
        before, here, after = got[i - 1 - lo], got[i - lo], got[i + 1 - lo]
        jump = np.minimum(np.abs(before - here), np.abs(here - after)) - np.abs(before - after)
        bad = jump.max(2) > LEVEL
        share = float(bad.mean())
        if share > SHARE:
            ys, xs = np.where(bad)
            out.append((i, share, (int(xs.min() * 8), int(xs.max() * 8 + 8), int(ys.min() * 8), int(ys.max() * 8 + 8))))
    return out


def main():
    if not os.path.isdir(FRAMES):
        sys.exit(f'no frames in {FRAMES}')
    count = int(sys.argv[2]) + 1 if len(sys.argv) > 2 else len([n for n in os.listdir(FRAMES) if n.startswith('f_')])
    with Pool(3) as pool:
        found = [x for part in pool.map(piece, [(k, min(count, k + STEP), count) for k in range(0, count, STEP)]) for x in part]
    odd = [i for i, _, _ in found]
    alone = [x for x in found if not any(j != x[0] and abs(j - x[0]) <= 3 for j in odd)]
    print(f'{FILM}: {count} frames, {len(alone)} odd ones alone, {len(found) - len(alone)} in a row')
    for i, share, (x0, x1, y0, y1) in sorted(alone, key=lambda x: -x[1]):
        print(f'  frame {i} at {i / 30:.2f} s: {share * 100:.1f}% of the picture, across {x0}-{x1}, down {y0}-{y1}' + ('   <- look at this one' if share > 0.02 else ''))


if __name__ == '__main__':
    main()
