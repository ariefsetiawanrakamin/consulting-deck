#!/usr/bin/env python3
"""Render a .pptx to PNGs and 2x2 contact sheets for visual QA.

Usage
  python3 render.py out/deck.pptx                 # all slides -> out/render/
  python3 render.py out/deck.pptx --slides 4 7    # re-check only slides 4 and 7, sharper
  python3 render.py out/deck.pptx --dpi 80 --outdir qa

Needs LibreOffice (soffice) and poppler (pdftoppm). Also opens the file with
python-pptx when installed, as a quick structural check, and lists text boxes
whose text likely overflows their box (a rough heuristic; confirm on the render).
"""
import argparse
import glob
import os
import shutil
import subprocess
import sys
import tempfile

from PIL import Image


def structural_check(pptx):
    try:
        from pptx import Presentation
        from pptx.util import Emu
    except ImportError:
        print('python-pptx not installed: skipping structural check')
        return
    prs = Presentation(pptx)
    print(f'opened OK: {len(prs.slides)} slides')
    warnings = 0
    for i, slide in enumerate(prs.slides, 1):
        for sh in slide.shapes:
            if not sh.has_text_frame or not sh.text_frame.text.strip() or sh.width is None:
                continue
            w_in, h_in = Emu(sh.width).inches, Emu(sh.height).inches
            lines = 0.0
            size = 12.0
            for p in sh.text_frame.paragraphs:
                for r in p.runs:
                    if r.font.size:
                        size = r.font.size.pt
                chars_per_line = max(1.0, w_in * 72 / (size * 0.52))
                lines += max(1, -(-len(p.text) // int(chars_per_line)))
            need = lines * size * 1.2 / 72
            if need > h_in * 1.15 + 0.05:
                warnings += 1
                print(f'  slide {i}: may overflow ({need:.2f} in needed, {h_in:.2f} in box): "{sh.text_frame.text[:60]}"')
    if not warnings:
        print('no likely text overflow found')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pptx')
    ap.add_argument('--outdir')
    ap.add_argument('--dpi', type=int)
    ap.add_argument('--slides', type=int, nargs='*')
    a = ap.parse_args()

    soffice = shutil.which('soffice') or shutil.which('libreoffice')
    if not soffice or not shutil.which('pdftoppm'):
        sys.exit('Needs LibreOffice (soffice) and poppler-utils (pdftoppm) on PATH.')

    structural_check(a.pptx)
    outdir = a.outdir or os.path.join(os.path.dirname(os.path.abspath(a.pptx)), 'render')
    os.makedirs(outdir, exist_ok=True)
    base = os.path.splitext(os.path.basename(a.pptx))[0]

    with tempfile.TemporaryDirectory() as profile:
        subprocess.run([soffice, f'-env:UserInstallation=file://{profile}', '--headless', '--convert-to', 'pdf',
                        '--outdir', outdir, a.pptx], check=True, capture_output=True)
    pdf = os.path.join(outdir, base + '.pdf')

    if a.slides:
        for n in a.slides:
            subprocess.run(['pdftoppm', '-r', str(a.dpi or 90), '-f', str(n), '-l', str(n), '-png', pdf,
                            os.path.join(outdir, f'check')], check=True)
        print('\n'.join(sorted(glob.glob(os.path.join(outdir, 'check*.png')))))
        return

    for f in glob.glob(os.path.join(outdir, 's-*.png')) + glob.glob(os.path.join(outdir, 'sheet-*.png')):
        os.remove(f)
    subprocess.run(['pdftoppm', '-r', str(a.dpi or 55), '-png', pdf, os.path.join(outdir, 's')], check=True)
    pages = sorted(glob.glob(os.path.join(outdir, 's-*.png')))
    for k in range(0, len(pages), 4):
        ims = [Image.open(p) for p in pages[k:k + 4]]
        w, h = ims[0].size
        sheet = Image.new('RGB', (w * 2 + 30, h * 2 + 30), 'white')
        for j, im in enumerate(ims):
            sheet.paste(im, (10 + (j % 2) * (w + 10), 10 + (j // 2) * (h + 10)))
        sheet.save(os.path.join(outdir, f'sheet-{k // 4 + 1}.png'))
    print(f'{len(pages)} slides rendered to {outdir}; contact sheets: sheet-*.png')


if __name__ == '__main__':
    main()
