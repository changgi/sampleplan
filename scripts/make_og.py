#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Sampleplan 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (240, 243, 238)
CARD = (252, 253, 250)
INK = (18, 29, 22)
INK2 = (30, 49, 40)
MUT = (63, 83, 72)
FAINT = (77, 90, 80)
RULE = (205, 216, 205)
NAVY = (22, 48, 42)
SIGNAL = (161, 54, 26)
GREEN = (20, 82, 63)
AMBER = (111, 82, 9)
TRACK = (225, 232, 223)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


def icons() -> None:
    """층(grid) 위에 표본으로 고른 칸 점들이 있는 아이콘."""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Sampleplan">\n'
        '<rect width="64" height="64" rx="13" fill="#16302a"/>\n'
        '<g fill="#cfdcd2">'
        '<rect x="12" y="12" width="9" height="9"/><rect x="24" y="12" width="9" height="9"/><rect x="36" y="12" width="9" height="9"/><rect x="48" y="12" width="4" height="9"/>'
        '<rect x="12" y="24" width="9" height="9"/><rect x="24" y="24" width="9" height="9"/><rect x="36" y="24" width="9" height="9"/><rect x="48" y="24" width="4" height="9"/>'
        '<rect x="12" y="36" width="9" height="9"/><rect x="24" y="36" width="9" height="9"/><rect x="36" y="36" width="9" height="9"/><rect x="48" y="36" width="4" height="9"/>'
        '<rect x="12" y="48" width="9" height="4"/><rect x="24" y="48" width="9" height="4"/><rect x="36" y="48" width="9" height="4"/><rect x="48" y="48" width="4" height="4"/>'
        "</g>"
        '<rect x="24" y="24" width="9" height="9" fill="#8fd0b6"/>'
        '<rect x="36" y="36" width="9" height="9" fill="#a1361a"/>'
        "</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        s = size / 64
        for y in (12, 24, 36, 48):
            h = 9 if y < 48 else 4
            for x, w in ((12, 9), (24, 9), (36, 9), (48, 4)):
                d.rectangle([x * s, y * s, (x + w) * s, (y + h) * s], fill=(207, 220, 210))
        d.rectangle([24 * s, 24 * s, 33 * s, 33 * s], fill=(143, 208, 182))
        d.rectangle([36 * s, 36 * s, 45 * s, 45 * s], fill=(161, 54, 26))
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(231, 237, 230), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(231, 237, 230), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    s = 54 / 64
    for y in (12, 24, 36, 48):
        h = 9 if y < 48 else 4
        for x, w in ((12, 9), (24, 9), (36, 9), (48, 4)):
            d.rectangle([64 + x * s, 54 + y * s, 64 + (x + w) * s, 54 + (y + h) * s], fill=(207, 220, 210))
    d.rectangle([64 + 24 * s, 54 + 24 * s, 64 + 33 * s, 54 + 33 * s], fill=(143, 208, 182))
    d.text((136, 50), "Sampleplan", font=serif_b(40), fill=INK)
    d.text((138, 106), "표본검사 설계 · sampling design", font=sans(17), fill=MUT)

    d.text((64, 168), "몇 건을", font=serif_b(56), fill=INK)
    d.text((64, 238), "뽑아야 하나", font=serif_b(56), fill=INK)
    d.text((64, 330), "신뢰수준과 허용오차로 표본 크기를 정하고,", font=sans(23), fill=INK2)
    d.text((64, 366), "층마다 뽑을 번호와 검사 여력을 견줍니다.", font=sans(23), fill=INK2)

    d.rounded_rectangle([748, 126, 1140, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((776, 150), "표본 · 한빛기록원 성남분원", font=sans_b(19), fill=INK)
    d.rounded_rectangle([776, 186, 852, 264], radius=12, fill=(248, 230, 223), outline=SIGNAL, width=2)
    d.text((798, 204), "C", font=serif_b(40), fill=SIGNAL)
    d.text((872, 194), "70.8", font=serif_b(54), fill=NAVY)
    d.text((1012, 224), "/ 100", font=mono(22), fill=FAINT)

    d.text((776, 292), "필요 222 · 검사 여력 45", font=sans(17), fill=MUT)

    rows = [("성남서고 A", 0.46, 0.46), ("성남서고A", 0.35, 0.35), ("오송서고", 0.17, 0.17), ("미디어실", 0.02, 0.02)]
    y = 330
    for name, pop, sam in rows:
        d.text((776, y), name, font=sans(15), fill=INK2)
        L0, L1 = 900, 1108
        d.rounded_rectangle([L0, y + 2, L1, y + 9], radius=4, fill=TRACK)
        d.rounded_rectangle([L0, y + 12, L1, y + 19], radius=4, fill=TRACK)
        d.rounded_rectangle([L0, y + 2, L0 + int((L1 - L0) * pop), y + 9], radius=4, fill=(154, 167, 157))
        d.rounded_rectangle([L0, y + 12, L0 + int((L1 - L0) * sam), y + 19], radius=4, fill=GREEN)
        y += 40
    d.text((776, 494), "뽑은 번호 2, 4, 7, 9, 11 … · 시드 20261209", font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/sampleplan · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
