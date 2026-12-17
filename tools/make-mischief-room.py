"""Make the Midnight Mischief bedroom and its "in front" layers.

Reads   images/mischief/originals/bedroom.webp
Writes  images/mischief/bedroom.webp               the room
        images/mischief/occ-<name>.webp            pieces of the room cut out with a soft edge, laid
                                                   back over the Bed Heads so they really go behind
                                                   the headboard, wardrobe, laundry basket and toy chest

The pieces are cut from the room itself, so they line up exactly and look like part of it.
The script prints each piece's box (as % of the room) for js in midnight-mischief.html.

    pip install pillow numpy opencv-python-headless
    python3 tools/make-mischief-room.py
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "images" / "mischief"
FEATHER = 1.6   # px of softness on each piece's edge


def pct_box(x0, y0, x1, y1, W, H):
    return (int(x0 * W / 100), int(y0 * H / 100), int(x1 * W / 100), int(y1 * H / 100))


def grabcut(bgr, rect_pct):
    H, W = bgr.shape[:2]
    a, b, c, d = pct_box(*rect_pct, W, H)
    mask = np.zeros((H, W), np.uint8)
    bgm, fgm = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(bgr, mask, (a, b, c - a, d - b), bgm, fgm, 8, cv2.GC_INIT_WITH_RECT)
    m = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))       # fill small gaps
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)                      # keep the biggest piece
    if n > 1:
        keep = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
        m = np.where(lab == keep, 255, 0).astype(np.uint8)
    # fill any holes (knobs, the chest's star) by filling the outline solid
    contours, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    filled = np.zeros_like(m)
    cv2.drawContours(filled, contours, -1, 255, thickness=cv2.FILLED)
    return filled


def headboard_mask(W, H):
    """Five rounded scallops (measured on the picture), filled straight down to the bed."""
    # (centre x %, top y %, half-width %)
    scallops = [(36.9, 39.1, 2.9), (42.3, 36.7, 2.4), (47.3, 34.4, 2.9), (52.4, 36.7, 2.25), (57.6, 38.9, 3.05)]
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    m = np.zeros((H, W), bool)
    for cx, top, half in scallops:
        cxp, topp, a = cx * W / 100, top * H / 100, half * W / 100
        b = a * 1.02                                      # round arches (in pixels)
        inside_x = np.abs(xs - cxp) <= a
        arch_top = topp + b - b * np.sqrt(np.clip(1 - ((xs - cxp) / a) ** 2, 0, 1))
        m |= inside_x & (ys >= arch_top) & (ys <= 52 * H / 100)
    return (m * 255).astype(np.uint8)


def save_piece(img, mask, name, W, H, crop_rows=None):
    if crop_rows:
        y0, y1 = int(crop_rows[0] * H / 100), int(crop_rows[1] * H / 100)
        mask[:y0] = 0
        mask[y1:] = 0
    soft = Image.fromarray(mask).filter(ImageFilter.GaussianBlur(FEATHER))
    rgba = img.copy()
    rgba.putalpha(soft)
    box = soft.point(lambda v: 255 if v > 8 else 0).getbbox()
    piece = rgba.crop(box)
    piece.save(DIR / f"occ-{name}.webp", "WEBP", quality=92, method=6)
    x0, y0, x1, y1 = box
    print(f"  {name}: {{ x: {100 * x0 / W:.2f}, y: {100 * y0 / H:.2f}, w: {100 * (x1 - x0) / W:.2f}, h: {100 * (y1 - y0) / H:.2f} }},")


def main():
    img = Image.open(DIR / "originals" / "bedroom.webp").convert("RGB")
    W, H = img.size
    img.save(DIR / "bedroom.webp", "WEBP", quality=88, method=6)
    print(f"images/mischief/bedroom.webp  {W}x{H}  {(DIR / 'bedroom.webp').stat().st_size // 1024} KB")
    bgr = cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2BGR)
    print("pieces (% of the room):")
    save_piece(img, headboard_mask(W, H), "headboard", W, H)
    save_piece(img, grabcut(bgr, (0, 12.5, 22.5, 75)), "wardrobe", W, H)
    save_piece(img, grabcut(bgr, (72.8, 60, 82.6, 75)), "basket", W, H)
    save_piece(img, grabcut(bgr, (82.5, 47, 100, 77.5)), "chest", W, H, crop_rows=(57.6, 100))   # just the front, not the lid


if __name__ == "__main__":
    main()
