#!/usr/bin/env python3
"""Bake slide backgrounds and avatars for a consulting deck.

pptxgenjs cannot fill shapes with gradients, so backgrounds are baked into JPGs.
Every role works with or without a photo: when no photo is given, a photo-free
gradient background is generated from the theme instead.

Usage
  python3 backgrounds.py bg --theme themes/forest-navy.json --out assets \
      --cover field.jpg --agenda team.jpg@0.2,0,1,0.8 \
      --divider ops.jpg people.jpg plant.jpg site.jpg \
      --content office.jpg --closing field.jpg@0,0.3,0.7,1

  python3 backgrounds.py avatar face.jpg assets/avatar_jd.png [--box x0,y0,x1,y1]

Photo spec:  path            use the whole photo (centre-cropped to 16:9)
             path@x0,y0,x1,y1  first crop a region given as fractions (0-1),
                             e.g. to get a second look from the same photo.

Outputs (in --out): bg_cover.jpg, bg_agenda.jpg, bg_divider1..N.jpg,
bg_content.jpg, bg_closing.jpg. Roles you skip get a photo-free version.
"""
import argparse
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1920, 1080


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def load(spec):
    path, _, box = spec.partition('@')
    im = Image.open(path).convert('RGB')
    if box:
        x0, y0, x1, y1 = (float(v) for v in box.split(','))
        w, h = im.size
        im = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
    return im


def fit(im, w=W, h=H):
    s = max(w / im.width, h / im.height)
    im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def ramp(c1, c2):
    x = np.linspace(0, 1, W)[None, :, None]
    return np.array(c1) * (1 - x) + np.array(c2) * x, x


def abstract(c1, c2, light=False, variant=0):
    """Photo-free stand-in: soft blurred shapes so the slide is not a flat fill.
    `variant` moves the shapes so dividers and covers do not look identical."""
    base, _ = ramp(c1, c2)
    im = Image.fromarray(np.broadcast_to(base, (H, W, 3)).astype('uint8'))
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    tone = (255, 255, 255) if not light else tuple(max(0, v - 40) for v in c2)
    dx, dy, k = [(0, 0, 1.0), (-260, 180, 0.85), (180, -120, 1.15), (-120, 320, 0.95), (260, 140, 1.05), (-340, -60, 0.9)][variant % 6]
    for (cx, cy, r, a) in [(1500 + dx, 250 + dy, 520 * k, 46), (1750 - dx // 2, 900 - dy // 2, 420 * k, 34),
                           (300 + dx // 3, 1050, 380, 24), (1100 + dx, 600 - dy, 260 * k, 18)]:
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=tone + (a,))
    layer = layer.filter(ImageFilter.GaussianBlur(90))
    im = Image.alpha_composite(im.convert('RGBA'), layer).convert('RGB')
    return im


def dark(src, c1, c2, a_left=0.88, a_right=0.30, variant=0):
    """Cover / agenda / divider / closing: dark overlay, strongest on the left where the text sits."""
    if src is None:
        return abstract(c1, c2, variant=variant)
    a = np.asarray(fit(src)).astype(float)
    col, x = ramp(c1, c2)
    alpha = a_left + (a_right - a_left) * x
    return Image.fromarray((a * (1 - alpha) + col * alpha).astype('uint8'))


def wash(src, c1, c2, blur=5, alpha=0.80):
    """Content slides: blurred photo under a pale wash so cards and text stay readable."""
    if src is None:
        return abstract(c1, c2, light=True)
    a = np.asarray(fit(src).filter(ImageFilter.GaussianBlur(blur))).astype(float)
    col, _ = ramp(c1, c2)
    return Image.fromarray((a * (1 - alpha) + col * alpha).astype('uint8'))


def cmd_bg(args):
    theme = json.load(open(args.theme))
    d1, d2 = (hex_rgb(c) for c in theme['overlay']['dark'])
    w1, w2 = (hex_rgb(c) for c in theme['overlay']['wash'])
    get = lambda s: load(s) if s else None
    out = args.out.rstrip('/')
    import os
    os.makedirs(out, exist_ok=True)

    jobs = [('bg_cover.jpg', dark(get(args.cover), d1, d2)),
            ('bg_agenda.jpg', dark(get(args.agenda), d1, d2, 0.9, 0.55, variant=1)),
            ('bg_content.jpg', wash(get(args.content), w1, w2)),
            ('bg_closing.jpg', dark(get(args.closing), d1, d2, variant=2))]
    dividers = args.divider or []
    for i in range(max(len(dividers), args.dividers)):
        src = get(dividers[i]) if i < len(dividers) else None
        jobs.append((f'bg_divider{i + 1}.jpg', dark(src, d1, d2, variant=3 + i)))
    for name, im in jobs:
        im.save(f'{out}/{name}', quality=88)
        print(f'{out}/{name}')
    used = [s for s in [args.cover, args.agenda, args.content, args.closing, *dividers] if s]
    for spec in {u for u in used if used.count(u) > 1}:
        print(f'note: {spec} is used for more than one slide; crop a different region (path@x0,y0,x1,y1) so slides do not look repeated.', file=sys.stderr)


def cmd_avatar(args):
    im = load(args.src + (f'@{args.box}' if args.box else ''))
    s = min(im.size)
    im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2)).resize((300, 300), Image.LANCZOS)
    mask = Image.new('L', (300, 300), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, 299, 299), fill=255)
    im.putalpha(mask)
    im.save(args.out)
    print(args.out)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    b = sub.add_parser('bg', help='bake slide backgrounds')
    b.add_argument('--theme', required=True)
    b.add_argument('--out', default='assets')
    for role in ('cover', 'agenda', 'content', 'closing'):
        b.add_argument(f'--{role}')
    b.add_argument('--divider', nargs='*', help='one photo per divider, in order')
    b.add_argument('--dividers', type=int, default=4, help='minimum number of divider backgrounds (default 4)')
    b.set_defaults(fn=cmd_bg)
    a = sub.add_parser('avatar', help='square, circular 300 px avatar PNG')
    a.add_argument('src')
    a.add_argument('out')
    a.add_argument('--box', help='crop region as fractions x0,y0,x1,y1 before squaring')
    a.set_defaults(fn=cmd_avatar)
    args = p.parse_args()
    args.fn(args)


if __name__ == '__main__':
    main()
