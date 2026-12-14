"""Locate the hand-drawn plaque signboards inside a generated lettering sheet.

The generated sheets (art-source/letters-v2-*.png) put each plaque on a flat
grey background, so a distance-from-grey mask plus connected components gives
the exact bounding boxes. Output is a JSON file the atlas in art.js consumes.

Usage: python scripts/build-plaques.py
"""

import json
import os
import sys
from collections import deque

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEETS = {
    "letters2a": ("art-source/letters-v2-a.png",
                  ["Resume", "Options", "How to play", "Main menu",
                   "Back", "Cancel", "Switch", "Got it"]),
    "letters2b": ("art-source/letters-v2-b.png",
                  ["Shuffle", "Deal", "Skip", "End run",
                   "Claim reward", "Prev", "Next", "Save deck"]),
    "letters2e": ("art-source/letters-v2-e.png",
                  ["Muscle Club", "Pause", "Rematch", "Pick a fight",
                   "Tune back in", "Skip intro", "Reset", "Heal 2"]),
    "letters2d": ("art-source/letters-v2-d.png",
                  ["All", "Units", "Actions", "Reality",
                   "Rules", "Deck", "Auto build", "Clear"]),
}
BG = (138, 138, 138)
TOL = 26
SCALE = 4


def boxes(path):
    im = Image.open(path).convert("RGB")
    small = im.resize((im.width // SCALE, im.height // SCALE), Image.BILINEAR)
    w, h = small.size
    px = small.load()
    fg = [[False] * w for _ in range(h)]
    for y in range(h):
        row = fg[y]
        for x in range(w):
            r, g, b = px[x, y]
            if abs(r - BG[0]) + abs(g - BG[1]) + abs(b - BG[2]) > TOL * 3:
                row[x] = True
    seen = [[False] * w for _ in range(h)]
    out = []
    for y in range(h):
        for x in range(w):
            if not fg[y][x] or seen[y][x]:
                continue
            q = deque([(x, y)])
            seen[y][x] = True
            x0 = x1 = x
            y0 = y1 = y
            n = 0
            while q:
                cx, cy = q.popleft()
                n += 1
                if cx < x0: x0 = cx
                if cx > x1: x1 = cx
                if cy < y0: y0 = cy
                if cy > y1: y1 = cy
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h and fg[ny][nx] and not seen[ny][nx]:
                            seen[ny][nx] = True
                            q.append((nx, ny))
            if n > (w * h) // 400:
                out.append((x0 * SCALE, y0 * SCALE, (x1 + 1) * SCALE, (y1 + 1) * SCALE))
    return im.size, out


def main():
    result = {}
    for key, (rel, names) in SHEETS.items():
        size, found = boxes(os.path.join(ROOT, rel))
        found.sort(key=lambda b: (round(b[1] / max(1, size[1]) * 4), b[0]))
        if len(found) != len(names):
            print("!! %s found %d boxes, expected %d" % (rel, len(found), len(names)))
            for b in found:
                print("   ", b)
            sys.exit(1)
        result[key] = {"size": list(size), "cells": {}}
        for name, (x0, y0, x1, y1) in zip(names, found):
            x0 = max(0, x0 - 2); y0 = max(0, y0 - 2)
            x1 = min(size[0], x1 + 2); y1 = min(size[1], y1 + 2)
            result[key]["cells"][name] = [x0, y0, x1 - x0, y1 - y0]
        print(key, size, "ok", len(found))
    dest = os.path.join(ROOT, "art-source", "letters-v2.json")
    with open(dest, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=1)
    print("wrote", dest)
    for key, v in result.items():
        for name, r in v["cells"].items():
            print(key, name, r)


if __name__ == "__main__":
    main()
