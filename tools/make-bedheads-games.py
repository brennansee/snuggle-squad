"""Make the web-ready art for Sock Drop and Follow the Crumbs.

Reads   images/sock-drop/originals/*.webp, images/crumbs/originals/*.webp
Writes  images/sock-drop/*.webp, images/crumbs/*.webp
          rooms, characters and objects (green screen removed, grids cut into single pictures), and
          occ-<place>.webp: the hiding places cut out of their own room, laid back over Zippy so
          Zippy really goes inside or behind them.
The boxes it prints (% of the room) are used in follow-the-crumbs.html.

    pip install pillow numpy opencv-python-headless
    python3 tools/make-bedheads-games.py
"""
import importlib.util
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOCK, CRUMB = ROOT / "images" / "sock-drop", ROOT / "images" / "crumbs"
spec = importlib.util.spec_from_file_location("key_bedheads", ROOT / "tools" / "key-bedheads.py")
kb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kb)


def trim(rgba, width, pad=6):
    box = rgba.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    box = (max(box[0] - pad, 0), max(box[1] - pad, 0), min(box[2] + pad, rgba.width), min(box[3] + pad, rgba.height))
    return kb.resize(rgba.crop(box), width)


def save(img, path, quality=88):
    img.save(path, "WEBP", quality=quality, method=6)
    print(f"  {path.relative_to(ROOT)}  {img.width}x{img.height}  {path.stat().st_size // 1024} KB")


def cut(folder, name, width, coral=False, edge=14):
    save(trim(Image.fromarray(kb.key_out(folder / "originals" / f"{name}.webp", fringe=coral, edge_px=edge)), width), folder / f"{name}.webp")


def grid(folder, sheet, cols, rows, names, width):
    """Cut a sheet into single pictures. Loose bits (stink swirls) go with the nearest grid square."""
    px = kb.key_out(folder / "originals" / f"{sheet}.webp")
    H, W = px.shape[:2]
    n, lab, stats, cent = cv2.connectedComponentsWithStats((px[..., 3] > 30).astype(np.uint8))
    for i, name in enumerate(names):
        keep = np.zeros((H, W), bool)
        for k in range(1, n):
            if stats[k, cv2.CC_STAT_AREA] > 60 and int(cent[k][1] // (H / rows)) * cols + int(cent[k][0] // (W / cols)) == i:
                keep |= lab == k
        soft = cv2.dilate(keep.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
        one = px.copy()
        one[..., 3] = np.where(soft, one[..., 3], 0)
        save(trim(Image.fromarray(one), width), folder / f"{name}.webp")


# ── the hiding places. Shapes are drawn on a 1422 x 800 copy of the wide rooms and an 800 x 1422 copy of the tall ones.
# mouth: the opening (centre x, centre y, half-width, half-height); Zippy comes up from inside it,
# so only the part in front of the opening is kept.
PLACES = {
    "kitchen": {
        "fridge": dict(rect=(0, 138, 241, 580)),
        "pot":    dict(poly=[(272, 398), (300, 388), (440, 388), (470, 398), (477, 430), (475, 540), (455, 562), (420, 571), (330, 571), (290, 562), (270, 540), (268, 430)],
                       ovals=[(263, 445, 21, 31), (484, 445, 18, 31)], mouth=(371, 404, 84, 12)),
        "table":  dict(poly=[(531, 384), (545, 375), (580, 368), (630, 365), (690, 364), (740, 366), (780, 372), (800, 381), (803, 392),
                             (815, 440), (830, 510), (837, 548), (826, 560), (804, 562), (784, 576), (760, 578), (735, 568), (712, 572),
                             (694, 582), (664, 583), (640, 574), (620, 570), (600, 576), (575, 577), (556, 570), (540, 574), (516, 566),
                             (496, 556), (499, 530), (512, 480), (524, 430)]),
        "oven":   dict(rect=(842, 360, 1050, 574)),
        "sack":   dict(rect=(1052, 374, 1242, 574), mouth=(1151, 393, 54, 11)),
        "basket": dict(rect=(1236, 398, 1414, 582), mouth=(1325, 441, 57, 13)),
    },
    "playroom": {
        "tent":    dict(poly=[(104, 168), (115, 165), (128, 195), (134, 163), (148, 163), (150, 190), (160, 165), (172, 172), (158, 218), (160, 245), (178, 262),
                              (197, 302), (218, 356), (237, 405), (264, 480), (286, 546), (230, 552), (90, 560), (30, 566), (0, 556), (0, 505), (40, 415), (115, 250), (118, 218)]),
        "drum":    dict(rect=(293, 398, 458, 550), mouth=(375, 409, 66, 8)),
        "chair":   dict(rect=(462, 312, 742, 550), within=[(462, 552), (462, 400), (478, 360), (512, 330), (572, 316), (600, 312), (636, 317), (650, 331), (675, 331),
                              (692, 345), (694, 360), (712, 362), (722, 380), (722, 412), (742, 425), (742, 552)]),
        "castle":  dict(poly=[(749, 343), (784, 287), (819, 342), (819, 356), (846, 356), (846, 383), (862, 383), (862, 356), (890, 356), (890, 383), (905, 383),
                              (905, 356), (932, 356), (931, 342), (966, 287), (1002, 342), (998, 344), (998, 544), (750, 544)], crisp=True),
        "toybox":  dict(rect=(1007, 398, 1188, 550), box=(1004, 1190, 424)),
        "pillows": dict(rect=(1193, 292, 1422, 560)),
    },
    "kitchen-tall": {
        "fridge": dict(rect=(18, 255, 222, 636)),
        "table":  dict(poly=[(284, 470), (292, 455), (320, 446), (360, 441), (402, 439), (445, 441), (485, 446), (512, 456), (519, 472), (530, 530), (545, 590),
                             (551, 618), (540, 634), (515, 641), (495, 635), (470, 640), (445, 648), (425, 642), (405, 650), (380, 640), (350, 646), (325, 640),
                             (305, 630), (275, 632), (250, 625), (242, 612), (258, 550)]),
        "oven":   dict(rect=(570, 428, 770, 638)),
        "pot":    dict(poly=[(50, 678), (65, 663), (235, 663), (251, 678), (256, 740), (256, 825), (235, 845), (190, 854), (120, 855), (65, 845), (43, 828), (40, 740)],
                       ovals=[(33, 719, 21, 31), (266, 718, 20, 31)], mouth=(148, 677, 86, 14)),
        "sack":   dict(rect=(570, 652, 790, 884), mouth=(685, 682, 63, 15)),
    },
    "playroom-tall": {
        "pillows": dict(rect=(26, 376, 226, 616)),
        "chair":   dict(rect=(252, 388, 530, 620), within=[(252, 620), (252, 500), (268, 490), (272, 445), (300, 423), (325, 410), (360, 405), (388, 393), (430, 395),
                              (445, 408), (470, 410), (495, 430), (508, 450), (512, 490), (530, 505), (530, 620)]),
        "castle":  dict(poly=[(541, 424), (573, 376), (604, 423), (604, 435), (632, 435), (632, 456), (645, 456), (645, 435), (670, 435), (670, 456), (683, 456),
                              (683, 435), (709, 435), (709, 425), (738, 376), (772, 425), (770, 428), (770, 608), (545, 608), (545, 426)], crisp=True),
        "drum":    dict(rect=(16, 622, 240, 834), mouth=(127, 645, 84, 14)),
        "toybox":  dict(rect=(564, 630, 788, 834), box=(560, 792, 676)),
    },
}


def place_mask(bgr, p):
    H, W = bgr.shape[:2]
    k = W / (800 if H > W else 1422)
    if "poly" in p:
        m = Image.new("L", (W, H))
        ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in p["poly"]], fill=255)
        for cx, cy, rx, ry in p.get("ovals", []):
            ImageDraw.Draw(m).ellipse([(cx - rx) * k, (cy - ry) * k, (cx + rx) * k, (cy + ry) * k], fill=255)
        m = np.asarray(m.filter(ImageFilter.GaussianBlur((1 if "crisp" in p else 4) * k))).copy()
        m = np.where(m > 127, 255, 0).astype(np.uint8)
    else:
        x0, y0, x1, y1 = (int(v * k) for v in p["rect"])
        mask = np.zeros((H, W), np.uint8)
        a, b = np.zeros((1, 65)), np.zeros((1, 65))
        cv2.setRNGSeed(1)
        cv2.grabCut(bgr, mask, (x0, y0, min(x1, W - 1) - x0, y1 - y0), a, b, 8, cv2.GC_INIT_WITH_RECT)
        m = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8))
        n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
        m = np.where(lab == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]), 255, 0).astype(np.uint8)
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        m = np.zeros_like(m)
        cv2.drawContours(m, cs, -1, 255, cv2.FILLED)
    if "within" in p:
        keep = Image.new("L", (W, H))
        ImageDraw.Draw(keep).polygon([(x * k, y * k) for x, y in p["within"]], fill=255)
        m[np.asarray(keep) == 0] = 0
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32) / k
    if "mouth" in p:
        cx, cy, rx, ry = p["mouth"]
        front = cy + ry * np.sqrt(np.clip(1 - ((xs - cx) / rx) ** 2, 0, 1))
        m[(np.abs(xs - cx) <= rx) & (ys < front)] = 0
        # the back of the rim goes too, but not the handles at the sides
        m[(np.abs(xs - cx) <= rx * 1.2) & (ys < cy)] = 0
    if "box" in p:
        l, r, front = p["box"]
        m[(xs >= l) & (xs <= r) & (ys < front)] = 0
    return m


def rooms():
    for room, places in PLACES.items():
        img = Image.open(CRUMB / "originals" / f"{room}.webp").convert("RGB")
        img = img.resize((1100, 1956) if "tall" in room else (2000, 1125), Image.LANCZOS)
        save(img, CRUMB / f"{room}.webp", 86)
        bgr = cv2.cvtColor(np.asarray(img), cv2.COLOR_RGB2BGR)
        W, H = img.size
        print(f"    {room}:")
        for name, p in places.items():
            soft = Image.fromarray(place_mask(bgr, p)).filter(ImageFilter.GaussianBlur(1.4))
            rgba = img.copy()
            rgba.putalpha(soft)
            x0, y0, x1, y1 = soft.point(lambda v: 255 if v > 8 else 0).getbbox()
            rgba.crop((x0, y0, x1, y1)).save(CRUMB / f"occ-{room}-{name}.webp", "WEBP", quality=90, method=6)
            print(f"      {name}: [{100 * x0 / W:.2f}, {100 * y0 / H:.2f}, {100 * (x1 - x0) / W:.2f}, {100 * (y1 - y0) / H:.2f}],")


def basket():
    """The laundry basket in two layers, so socks drop in between the back and the front."""
    full = trim(Image.fromarray(kb.key_out(SOCK / "originals" / "basket.webp")), 640)
    save(full, SOCK / "basket.webp")
    a = np.asarray(full).copy()
    H, W = a.shape[:2]
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    cx, cy, rx, ry = W * 0.5, H * 0.205, W * 0.40, H * 0.125      # the inside edge of the pink lining
    front = cy + ry * np.sqrt(np.clip(1 - ((xs - cx) / rx) ** 2, 0, 1))
    hide = np.where(np.abs(xs - cx) < rx, ys < front, ys < cy)
    m = Image.fromarray(np.where(hide, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    a[..., 3] = np.minimum(a[..., 3], np.asarray(m))
    save(Image.fromarray(a), SOCK / "basket-front.webp")


def main():
    for n, w in (("laundry-wide", 2000), ("laundry-tall", 1100)):
        img = Image.open(SOCK / "originals" / f"{n}.webp").convert("RGB")
        save(img.resize((w, round(img.height * w / img.width)), Image.LANCZOS), SOCK / f"{n}.webp", 86)
    basket()
    grid(SOCK, "socks", 3, 2, ["sock-hearts", "sock-stripes", "sock-stars", "sock-dots", "sock-moons", "sock-zigzag"], 200)
    grid(SOCK, "silly", 4, 2, ["duck", "pants", "waffle", "banana", "teapot", "teddy", "clock", "stinky"], 240)
    cut(SOCK, "zap-tipping", 560, True, 34)
    cut(SOCK, "zap-oops", 640, True)
    cut(SOCK, "win-socks", 820, True)
    cut(CRUMB, "zippy-hiding", 520)
    cut(CRUMB, "zippy-found", 620)
    cut(CRUMB, "waffle-feast", 820)
    grid(CRUMB, "surprises", 3, 2, ["bunny", "mouse", "owl", "jack", "cat", "pirate"], 320)
    grid(CRUMB, "crumbs", 3, 2, ["crumb1", "crumb2", "crumb3", "crumb4", "crumb5", "bitten"], 130)
    rooms()


if __name__ == "__main__":
    main()
