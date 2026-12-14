"""Key the flat grey background out of the generated plaque sheets.

The sheets come back with a solid #8a8a8a backdrop. Cropping the atlas rects
straight into a button leaves visible grey corners, so every sheet is converted
to real transparency here: grey pixels reachable from the image border become
alpha 0, and the one-pixel rim gets a soft alpha ramp so the ink outline does
not turn into a hard pixel staircase. Grey-ish pixels inside a plaque stay
opaque because the dark ink border blocks the flood fill.

Usage: python scripts/key-plaques.py
"""

import os
import sys
from collections import deque

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BG = np.array([138, 138, 138], dtype=np.int16)
MASK_TOL = 52          # treat as "definitely backdrop"
SOFT_LOW = 16          # fully transparent below this distance on the rim
SOFT_HIGH = 46         # fully opaque above this

JOBS = [
    ("art-source/letters-v2-a.png", "assets/letters2a.png"),
    ("art-source/letters-v2-b.png", "assets/letters2b.png"),
    ("art-source/letters-v2-c.png", "assets/letters2c.png"),
    ("art-source/letters-v2-d.png", "assets/letters2d.png"),
    ("art-source/letters-v2-e.png", "assets/letters2e.png"),
]


def key(path_in, path_out):
    im = Image.open(path_in).convert("RGB")
    arr = np.asarray(im).astype(np.int16)
    dist = np.abs(arr - BG).sum(axis=2)
    h, w = dist.shape

    looks_bg = dist <= MASK_TOL
    reachable = np.zeros_like(looks_bg)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if looks_bg[y, x] and not reachable[y, x]:
                reachable[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if looks_bg[y, x] and not reachable[y, x]:
                reachable[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and looks_bg[ny, nx] and not reachable[ny, nx]:
                reachable[ny, nx] = True
                q.append((ny, nx))

    alpha = np.full((h, w), 255, dtype=np.uint8)
    alpha[reachable] = 0

    # soft rim: kept pixels touching the removed region fade with distance
    rim = np.zeros_like(reachable)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        shifted = np.zeros_like(reachable)
        shifted[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = \
            reachable[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]
        rim |= shifted
    rim &= ~reachable
    ramp = np.clip((dist - SOFT_LOW) / float(SOFT_HIGH - SOFT_LOW), 0, 1) * 255
    alpha[rim] = ramp[rim].astype(np.uint8)

    out = np.dstack([arr.astype(np.uint8), alpha])
    img = Image.fromarray(out, "RGBA")
    img.save(path_out)
    cleared = int(reachable.sum())
    print("%-34s -> %-22s %s  cleared %.1f%% of pixels"
          % (os.path.basename(path_in), os.path.basename(path_out), img.size,
             100.0 * cleared / (w * h)))


def main():
    for src, dst in JOBS:
        p = os.path.join(ROOT, src)
        if not os.path.exists(p):
            print("skip missing", src)
            continue
        key(p, os.path.join(ROOT, dst))


if __name__ == "__main__":
    sys.exit(main())
