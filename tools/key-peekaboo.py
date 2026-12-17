"""Make the Peek-a-Boo! game art web-ready.

Reads   images/pillow-game/originals/<name>.png   (Peek, Boo and the pillow on a green screen,
                                                   plus background.png, the bedroom)
Writes  images/pillow-game/<name>.webp            (transparent, trimmed, resized)
        images/pillow-game/background.jpg         (the bedroom)

Poses listed together share one trim box, so swapping poses in the game doesn't make
the character jump around (keep every pose on the same size canvas, feet in the same place).
The key is a soft HSV key on the screen green. None of this art has greens of its own, so
every green goes (screen, floor shadows, green seen through bubbles) and leftover green
tint is pulled out of every pixel.

    pip install pillow numpy
    python3 tools/key-peekaboo.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
GAME = ROOT / "images" / "pillow-game"
SRC = GAME / "originals"

# (poses that share a trim box, output width in px: about 2x their largest size in the game)
GROUPS = [
    (["peek-searching", "peek-hmm", "peek-startled", "peek-fallen", "peek-cheer"], 640),
    (["boo-pop", "boo-giggle"], 560),
    (["boo-peek"], 400),
    (["pillow"], 520),
]
BACKGROUND_WIDTH = 1792


def ramp(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def key_out(path):
    rgb8 = Image.open(path).convert("RGB")
    px = np.asarray(rgb8, dtype=np.float32)
    hsv = np.asarray(rgb8.convert("HSV"), dtype=np.float32)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255

    e = 16   # the screen colour, from a strip round the edge
    border = np.concatenate([px[:e].reshape(-1, 3), px[-e:].reshape(-1, 3),
                             px[:, :e].reshape(-1, 3), px[:, -e:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    bg_h = np.asarray(Image.fromarray(bg.reshape(1, 1, 3).astype(np.uint8)).convert("HSV"), dtype=np.float32)[0, 0, 0] * 360 / 255

    # Peek, Boo and the pillow have no greens of their own, so anything green goes:
    # the screen, its darker shadows on the floor, and the green showing through bubbles
    dh = np.abs((h - bg_h + 180) % 360 - 180)
    green = (1 - ramp(dh, 24, 46)) * ramp(s, 0.25, 0.5) * ramp(v, 0.08, 0.3)
    alpha = 1 - green
    alpha = np.where(alpha < 0.06, 0, alpha)

    a = np.maximum(alpha, 1e-3)[..., None]
    col = (px - (1 - alpha[..., None]) * bg) / a
    # and pull any leftover green tint out of every pixel (hair tips, bubble rims)
    col[..., 1] = np.minimum(col[..., 1], np.maximum(col[..., 0], col[..., 2]))
    return np.dstack([np.clip(col, 0, 255), alpha * 255]).astype(np.uint8)


def resize(img, width):
    """Shrink with premultiplied alpha so edges don't pick up dark fringes."""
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
    for names, width in GROUPS:
        keyed = {n: key_out(SRC / f"{n}.png") for n in names}
        boxes = [Image.fromarray(k[..., 3]).point(lambda v: 255 if v > 12 else 0).getbbox() for k in keyed.values()]
        pad = 10
        H, W = next(iter(keyed.values())).shape[:2]
        box = (max(min(b[0] for b in boxes) - pad, 0), max(min(b[1] for b in boxes) - pad, 0),
               min(max(b[2] for b in boxes) + pad, W), min(max(b[3] for b in boxes) + pad, H))
        for n, k in keyed.items():
            img = resize(Image.fromarray(k).crop(box), width)
            out = GAME / f"{n}.webp"
            img.save(out, "WEBP", quality=90, method=6)
            print(f"{out.relative_to(ROOT)}  {img.width}x{img.height}  {out.stat().st_size // 1024} KB")
    bg = Image.open(SRC / "background.png").convert("RGB")
    if bg.width > BACKGROUND_WIDTH:
        bg = bg.resize((BACKGROUND_WIDTH, round(bg.height * BACKGROUND_WIDTH / bg.width)), Image.LANCZOS)
    out = GAME / "background.jpg"
    bg.save(out, "JPEG", quality=85, optimize=True, progressive=True)
    print(f"{out.relative_to(ROOT)}  {bg.width}x{bg.height}  {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
