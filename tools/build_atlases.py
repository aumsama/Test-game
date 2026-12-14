#!/usr/bin/env python3
"""
Picture sheets for the play link (AUM2-CHG-165, Aum 2026-12-07): the play link holds at most 512 files, so the many
small pictures in art/ are packed into a few sheets in assets/atlas/, and src/ui/atlas.json says where each picture
sits. The game cuts the picture it needs out of its sheet, so screens look the same.

Pictures stay one file each in art/ (art/staff/store, art/staff/office, art/catalog/ingredients,
art/catalog/products). After adding, replacing or removing any of them, run:

    python3 tools/build_atlases.py

(needs Python 3 with Pillow). tests/ui/atlas.test.ts fails while atlas.json does not match the files in art/.
"""
import hashlib
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(ROOT, 'art')
OUT_DIR = os.path.join(ROOT, 'assets', 'atlas')
MAP_FILE = os.path.join(ROOT, 'src', 'ui', 'atlas.json')

# Sheet group -> folder under art/ (also the path the game asks for, e.g. "staff/store/<file>.webp").
GROUPS = [
    ('staff-store', 'staff/store'),
    ('staff-office', 'staff/office'),
    ('ingredients', 'catalog/ingredients'),
    ('products', 'catalog/products'),
    ('equipment', 'catalog/equipment'),
]
# A sheet at most 1600 x 1600 (about 10 MB in memory when the phone opens it).
SHEET = 1600
GAP = 2
QUALITY = 92


def pack(sizes):
    """Shelf packing, tallest first. Returns [(sheet_no, x, y)] in the order of `sizes`."""
    order = sorted(range(len(sizes)), key=lambda i: (-sizes[i][1], -sizes[i][0]))
    place = [None] * len(sizes)
    sheet, x, y, shelf = 0, 0, 0, 0
    for i in order:
        w, h = sizes[i]
        if x + w > SHEET:
            x, y, shelf = 0, y + shelf + GAP, 0
        if y + h > SHEET:
            sheet, x, y, shelf = sheet + 1, 0, 0, 0
        place[i] = (sheet, x, y)
        x += w + GAP
        shelf = max(shelf, h)
    return place


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for f in os.listdir(OUT_DIR):
        os.remove(os.path.join(OUT_DIR, f))
    sheets, sprites = [], {}
    for group, folder in GROUPS:
        src = os.path.join(ART, folder)
        files = sorted(f for f in os.listdir(src) if f.endswith('.webp'))
        images = [Image.open(os.path.join(src, f)).convert('RGBA') for f in files]
        place = pack([im.size for im in images])
        count = max(p[0] for p in place) + 1
        for n in range(count):
            members = [i for i, p in enumerate(place) if p[0] == n]
            w = max(place[i][1] + images[i].width for i in members)
            h = max(place[i][2] + images[i].height for i in members)
            canvas = Image.new('RGBA', (w, h), (0, 0, 0, 0))
            name = f'atlas/{group}-{n + 1:02d}.webp'
            for i in members:
                _, x, y = place[i]
                canvas.paste(images[i], (x, y))
                sprites[f'{folder}/{files[i]}'] = [name, x, y, images[i].width, images[i].height]
            canvas.save(os.path.join(ROOT, 'assets', name), 'WEBP', quality=QUALITY, method=6)
            sheets.append(name)
    with open(MAP_FILE, 'w', encoding='utf-8') as fh:
        json.dump({'sheets': sheets, 'sprites': dict(sorted(sprites.items()))}, fh, separators=(',', ':'))
        fh.write('\n')
    print(f'{len(sprites)} pictures in {len(sheets)} sheets')


if __name__ == '__main__':
    sys.exit(main())
