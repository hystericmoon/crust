#!/usr/bin/env python3
"""Counsel (F135): re-tone the template's pictures to a colour from three values.

    python3 -I scripts/starter-templates/tone-counsel.py DARK MID LIGHT

Reads the grey masters in photos/counsel/grey/ and writes the toned JPEGs to
photos/counsel/. The values for each colour are in counsel-colour.ts. The same
input always writes the same files. Needs Pillow.
"""
import os
import sys

from PIL import Image, ImageOps

if len(sys.argv) != 4 or not all(v.startswith("#") and len(v) == 7 for v in sys.argv[1:]):
    sys.exit(__doc__)
dark, mid, light = sys.argv[1:]
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "photos", "counsel")
for name in sorted(os.listdir(os.path.join(here, "grey"))):
    grey = Image.open(os.path.join(here, "grey", name)).convert("L")
    out = ImageOps.colorize(grey, black=dark, mid=mid, white=light)
    path = os.path.join(here, name)
    # Step the quality down until the file fits the template limit (400 KB).
    for quality in (82, 76, 70, 64, 56):
        out.save(path, "JPEG", quality=quality, optimize=True, progressive=True)
        if os.path.getsize(path) < 390_000:
            break
    print(name, out.size, os.path.getsize(path) // 1000, "KB")
