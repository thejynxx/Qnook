"""Draws Qnook's toolbar icons: a green Q ring with a play triangle, on a dark tile.
Run: python3 scripts/make-icons.py  (needs: pip install cairocffi)"""
import math
import sys
from pathlib import Path

import cairocffi as cairo

BG = (0x12 / 255, 0x12 / 255, 0x12 / 255)
ACCENT = (0x2E / 255, 0xDB / 255, 0x7F / 255)  # Grove green, #2EDB7F
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "public/icon")


def rounded(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    ctx.close_path()


def draw(size):
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size)
    ctx = cairo.Context(surface)
    ctx.scale(size / 128, size / 128)
    rounded(ctx, 4, 4, 120, 120, 28)
    ctx.set_source_rgb(*BG)
    ctx.fill()
    # Q ring
    ctx.set_source_rgb(*ACCENT)
    ctx.set_line_width(13 if size > 24 else 16)
    ctx.arc(62, 60, 34, 0, 2 * math.pi)
    ctx.stroke()
    # Q tail: a short flat stroke crossing the ring, so it reads as a letter, not a magnifier
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(70, 84)
    ctx.line_to(104, 100)
    ctx.stroke()
    # Play triangle
    ctx.move_to(54, 45)
    ctx.line_to(77, 60)
    ctx.line_to(54, 75)
    ctx.close_path()
    ctx.fill()
    OUT.mkdir(parents=True, exist_ok=True)
    surface.write_to_png(str(OUT / f"{size}.png"))


for s in (16, 32, 48, 96, 128):
    draw(s)
print("icons written to", OUT)
