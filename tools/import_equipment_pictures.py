#!/usr/bin/env python3
"""
Equipment pictures for the shop scenes (AUM2-CHG-168, Aum 2026-12-07).

Aum draws every machine from 4 sides (ด้านหน้า = control side, ด้านหลัง, มุมซ้าย = front faces left, มุมขวา = front faces
right) and every table once. This tool copies only the sides the install points of data/shop_layouts.json use (plus
the front, which the model picker shows), crops each to its visible pixels, saves it as
art/catalog/equipment/<prototypeId>-<side>.webp and writes data/equipment_pictures.json: metres per source pixel and
the floor depth of each model, so the game draws every item at real size on every shop size.

    python3 tools/import_equipment_pictures.py "<folder with Aum's pictures>"
    python3 tools/build_atlases.py

Sizes: a reference width per family (the v1 sizes Aum saw), times 0.75 for every item (Aum 2026-12-07 "smaller"),
times 0.75 more for grills, 0.8 for espresso machines and 1.3 for cabinets (Aum's later rounds).
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'art', 'catalog', 'equipment')
SIDE_TH = {'front': 'ด้านหน้า', 'back': 'ด้านหลัง', 'left': 'มุมซ้าย', 'right': 'มุมขวา'}
# family -> (metres, source pixels) of the reference picture
REFERENCE = {
    'grill': (0.6, 411), 'stove': (0.45, 229), 'fridge': (0.55, 178), 'dry_cabinet': (0.6, 264),
    'espresso_machine': (0.35, 190), 'blender': (0.22, 206), 'shaver': (0.40, 279), 'foam_mixer': (0.35, 256),
    'juicer': (0.35, 261), 'toaster': (0.30, 251), 'mortar': (0.25, 190), 'dishwasher': (0.6, 261),
    'dish_set': (0.55, 282), 'table': (1.33, 375),
}
ALL_ITEMS = 0.75
EXTRA = {'grill': 0.75, 'espresso_machine': 0.8, 'dry_cabinet': 1.3}
COUNTER_FAMILIES = ['grill', 'espresso_machine', 'blender', 'shaver', 'foam_mixer', 'juicer', 'toaster', 'mortar']
KIND_FAMILIES = {
    'counter': COUNTER_FAMILIES, 'stove': ['stove'], 'fridge': ['fridge'], 'dry': ['dry_cabinet'],
    'dish_rack': ['dish_set'], 'dishwasher': ['dishwasher'], 'table': ['table'],
}


def visible(path):
    im = Image.open(path).convert('RGBA')
    box = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    return im.crop(box)


def main(src):
    models = json.load(open(os.path.join(ROOT, 'data', 'equipment.json'), encoding='utf-8'))['models']
    layouts = json.load(open(os.path.join(ROOT, 'data', 'shop_layouts.json'), encoding='utf-8'))['sizes']
    sides_of = {f: {'front'} for f in REFERENCE}
    for size in layouts:
        for p in size['points']:
            for f in KIND_FAMILIES.get(p['kind'], []):
                sides_of[f].add(p['face'])
    files = os.listdir(src)
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        os.remove(os.path.join(OUT, f))
    out = {}
    for m in models:
        fam = m['family']
        if fam not in REFERENCE:
            continue
        code = m['code']
        mine = {f.rsplit('.', 1)[0].rsplit('-', 1)[1]: f for f in files if f.split('-', 1)[0] == code and f.endswith('.webp')}
        if not mine:
            continue
        metres, px = REFERENCE[fam]
        scale = metres / px * ALL_ITEMS * EXTRA.get(fam, 1)
        if fam == 'table':
            im = visible(os.path.join(src, next(iter(mine.values()))))
            im.save(os.path.join(OUT, f"{m['prototypeId']}-front.webp"), 'WEBP', quality=92, method=6)
            depth = round(im.width * scale * 0.95, 4)
            out[m['prototypeId']] = {'metresPerPx': scale, 'sides': {'front': [im.width, im.height]}, 'depthFrontM': depth, 'depthSideM': depth}
            continue
        crops = {side: visible(os.path.join(src, mine[th])) for side, th in SIDE_TH.items() if th in mine}
        for side in sorted(sides_of[fam]):
            crops[side].save(os.path.join(OUT, f"{m['prototypeId']}-{side}.webp"), 'WEBP', quality=92, method=6)
        flat = fam == 'dish_set'
        out[m['prototypeId']] = {
            'metresPerPx': scale,
            'sides': {side: [crops[side].width, crops[side].height] for side in sorted(sides_of[fam])},
            # How deep the item stands on the floor or counter: its side view's width, or its front's width when seen from the side.
            'depthFrontM': 0.05 if flat else round(crops['right'].width * scale, 4),
            'depthSideM': 0.05 if flat else round(crops['front'].width * scale, 4),
        }
    with open(os.path.join(ROOT, 'data', 'equipment_pictures.json'), 'w', encoding='utf-8') as fh:
        fh.write('{\n "schemaVersion": 1,\n "source": "tools/import_equipment_pictures.py (AUM2-CHG-168)",\n "models": {\n')
        fh.write(',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, separators=(", ", ": "))}' for k, v in out.items()))
        fh.write('\n }\n}\n')
    print(f"{len(out)} models, {len(os.listdir(OUT))} pictures")


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
