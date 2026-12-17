"""Cut the Bed Heads (Zap and Zippy) out of their green screens.

Reads   images/characters/originals/<name>.png     (art on a bright-green screen)
Writes  images/characters/<name>.png               (full size, transparent, trimmed)
        images/characters/web/<name>.webp          (560px wide, for the website)

Soft HSV key on the screen green with a guard so colours away from that green stay solid:
Zippy's teal fur is close-ish to the screen, and both have fine wispy fur, so edges are
kept soft and the green is un-mixed out of them rather than cut hard. Leftover green tint
is pulled out of the soft edges only, so Zippy's teal keeps its colour.

    pip install pillow numpy
    python3 tools/key-bedheads.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
CHAR = ROOT / "images" / "characters"
NAMES = ["zap", "zippy"]
FRINGE = {"zap"}   # coral hair whose tips blend with the green into yellow (see key_out)
WEB_WIDTH = 560


def ramp(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def key_out(path, fringe=False, edge_px=25, fringe_color=None, fringe_hues=(35, 115)):
    rgb8 = Image.open(path).convert("RGB")
    px = np.asarray(rgb8, dtype=np.float32)
    hsv = np.asarray(rgb8.convert("HSV"), dtype=np.float32)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255

    e = 16
    border = np.concatenate([px[:e].reshape(-1, 3), px[-e:].reshape(-1, 3),
                             px[:, :e].reshape(-1, 3), px[:, -e:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    bg_h = np.asarray(Image.fromarray(bg.reshape(1, 1, 3).astype(np.uint8)).convert("HSV"), dtype=np.float32)[0, 0, 0] * 360 / 255

    dh = np.abs((h - bg_h + 180) % 360 - 180)
    green = (1 - ramp(dh, 18, 38)) * ramp(s, 0.3, 0.55) * ramp(v, 0.15, 0.4)
    near = 1 - ramp(np.linalg.norm(px - bg, axis=-1), 40, 120)
    alpha = 1 - green * np.maximum(near, 0.35)
    alpha = np.where(alpha < 0.06, 0, alpha)

    if fringe:
        # Zap's wispy coral hair tips blend with the green into a yellow-green that the key
        # above leaves alone. Zap has no yellows or greens, so treat those pixels as coral fur
        # mixed with screen: estimate how much fur is in each from its greenness (G minus the
        # larger of R and B), measured against Zap's own fur colour and the screen's.
        if fringe_color is None:
            furry = (alpha > 0.97) & ((h < 30) | (h > 340)) & (s > 0.3)   # coral fur
            fur = np.median(px[furry], axis=0)
        else:
            fur = np.array(fringe_color, dtype=np.float32)               # e.g. a glow's own colour
        spill = lambda c: c[..., 1] - np.maximum(c[..., 0], c[..., 2])
        # only along the outer edge, where the hair tips are (so yellow lightning bolts, waffles
        # and glowing stars inside the picture are left alone)
        edge = Image.fromarray(((alpha < 0.5) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(edge_px * 2 + 1))
        mixed = (h > fringe_hues[0]) & (h < fringe_hues[1]) & (s > 0.2) & (alpha > 0) & (np.asarray(edge) > 0)
        a2 = np.clip((spill(px) - spill(bg)) / (spill(fur) - spill(bg)), 0, 1)
        alpha = np.where(mixed, np.minimum(alpha, a2), alpha)
        alpha = np.where(alpha < 0.06, 0, alpha)

    a = np.maximum(alpha, 1e-3)[..., None]
    col = (px - (1 - alpha[..., None]) * bg) / a
    soft = alpha < 0.97
    col[..., 1] = np.where(soft, np.minimum(col[..., 1], np.maximum(col[..., 0], col[..., 2])), col[..., 1])
    return np.dstack([np.clip(col, 0, 255), alpha * 255]).astype(np.uint8)


def resize(img, width):
    if img.width <= width:
        return img
    height = round(img.height * width / img.width)
    pre = np.asarray(img, dtype=np.float32)
    pre[..., :3] *= pre[..., 3:] / 255
    small = Image.fromarray(pre.astype(np.uint8)).resize((width, height), Image.LANCZOS)
    out = np.asarray(small, dtype=np.float32)
    out[..., :3] = np.where(out[..., 3:] > 0, out[..., :3] * 255 / np.maximum(out[..., 3:], 1), 0)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def main():
    (CHAR / "web").mkdir(exist_ok=True)
    for name in NAMES:
        rgba = Image.fromarray(key_out(CHAR / "originals" / f"{name}.png", fringe=name in FRINGE))
        box = rgba.getchannel("A").point(lambda x: 255 if x > 12 else 0).getbbox()
        pad = 10
        box = (max(box[0] - pad, 0), max(box[1] - pad, 0), min(box[2] + pad, rgba.width), min(box[3] + pad, rgba.height))
        full = rgba.crop(box)
        full.save(CHAR / f"{name}.png", optimize=True)
        web = resize(full, WEB_WIDTH)
        web.save(CHAR / "web" / f"{name}.webp", "WEBP", quality=90, method=6)
        print(f"{name:8s} {full.width}x{full.height} png · web {web.width}x{web.height} "
              f"{(CHAR / 'web' / f'{name}.webp').stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
