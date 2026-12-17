"""Cut the Pyjama Party art (dress-up.html) into layers.

Reads   images/dress-up/originals/*.webp   (sheets on green or blue, plus the bedroom)
Writes  images/dress-up/<who>.webp          the figure in plain white pyjamas
                        <who>-curl.webp     the same head in curlers
                        <who>-zzz.webp      closed eyes, laid over the face at bedtime
                        <who>-pj.webp       where the pyjamas are (the pattern goes here)
                        hat-*.webp, slip-*.webp, room.webp, blanket.webp
Prints the numbers used in js/dress-up.js (all in pixels of the 560-wide figure).

    pip install pillow numpy opencv-python-headless
    python3 tools/make-dress-up.py
"""
import importlib.util, json
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "images" / "dress-up"; SRC = OUT / "originals"; TMP = OUT / "_tmp.png"
spec = importlib.util.spec_from_file_location("kb", ROOT / "tools" / "key-bedheads.py")
kb = importlib.util.module_from_spec(spec); spec.loader.exec_module(kb)

SHEETS = {"a": ["zap", "zippy", "boo"], "b": ["nighty-light", "peek", "story-roary"], "c": ["jumpin-jammies", "snack-attack", "baby-blanky"]}
W = 560   # width of each finished figure; it is cut from a 672-wide column


def cut(name, blue=False, fringe=False):
    """Remove the screen. Blue sheets have blue and green swapped first, so the green key works on both."""
    rgb = Image.open(SRC / f"{name}.webp").convert("RGB")
    if blue:
        r, g, b = rgb.split(); rgb = Image.merge("RGB", (r, b, g))
    rgb.save(TMP)
    px = kb.key_out(TMP, fringe=fringe, edge_px=12)
    solid = cv2.erode((px[..., 3] > 110).astype(np.uint8), np.ones((9, 9), np.uint8))
    whole = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) > 0   # minty hair is near the screen colour: keep it solid
    src = np.asarray(rgb)
    px[whole, :3] = src[whole]; px[whole, 3] = 255
    if blue:
        px = px[..., [0, 2, 1, 3]]
    return px


def save(img, name, q=88):
    p = OUT / f"{name}.webp"; img.save(p, "WEBP", quality=q, method=6); return p.stat().st_size // 1024


def feather(mask, r):
    return np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


info = {}
for s, names in SHEETS.items():
    blue = s == "c"
    base, zzz, curl = (cut(f"{k}-{s}", blue, fringe=not blue) for k in ("dolls", "asleep", "curlers"))
    H = base.shape[0]
    n, lab, st, _ = cv2.connectedComponentsWithStats((base[..., 3] > 90).astype(np.uint8))
    big = sorted(sorted(range(1, n), key=lambda k: -st[k, 4])[:3], key=lambda k: st[k, 0])
    for who, k in zip(names, big):
        x, y, w, h = st[k, :4]
        feet = np.where((lab[y + h - 60:y + h] == k).any(0))[0]
        cx = (feet[0] + feet[-1]) // 2
        x0 = int(cx - 336); top = 60; bot = H - 60
        def crop(a):
            out = np.zeros((bot - top, 672, a.shape[2]), a.dtype)
            sx0, sx1 = max(0, x0), min(a.shape[1], x0 + 672)
            out[:, sx0 - x0:sx1 - x0] = a[top:bot, sx0:sx1]
            return out
        # only this figure, not the neighbour's elbow
        others = np.isin(lab, [b for b in big if b != k]).astype(np.uint8)
        others = cv2.dilate(others, np.ones((25, 25), np.uint8)) * (lab != k)
        def only(a):
            a = a.copy(); a[..., 3] = np.where(others > 0, 0, a[..., 3]); return crop(a)
        B, Z, C = only(base), only(zzz), only(curl)
        if who == "zap":                              # fur tips that went yellow against the green: back to coral
            for a in (B, Z, C):
                hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32)
                tip = (hsv[..., 0] > 13) & (hsv[..., 0] < 62) & (hsv[..., 1] > 25)
                hsv[..., 0] = np.where(tip, 5, hsv[..., 0]); hsv[..., 1] = np.where(tip, np.minimum(hsv[..., 1], 130), hsv[..., 1])
                a[..., :3] = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)
        # closed eyes: where the two faces differ, between the hair and the collar
        f = B[..., :3].astype(np.float32); hh = h
        d = np.abs(f - Z[..., :3].astype(np.float32)).max(-1) * (B[..., 3] > 200)
        fy0, fy1 = y - top + int(hh * 0.24), y - top + int(hh * 0.48)
        m = np.zeros(d.shape, np.uint8); m[fy0:fy1, 190:482] = (d[fy0:fy1, 190:482] > 60)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        ys, xs = np.where(m); ex0, ex1, ey0, ey1 = np.percentile(xs, 1), np.percentile(xs, 99), np.percentile(ys, 1), np.percentile(ys, 99)
        yy, xx = np.mgrid[0:B.shape[0], 0:672]
        ell = (((xx - (ex0 + ex1) / 2) / ((ex1 - ex0) / 2 + 26)) ** 2 + ((yy - (ey0 + ey1) / 2) / ((ey1 - ey0) / 2 + 24)) ** 2) < 1
        zz = Z.copy(); zz[..., 3] = (feather(ell, 7) * (Z[..., 3] / 255) * 255).astype(np.uint8)
        # white pyjamas: pale and colourless, below the chin
        mx, mn = f.max(-1), f.min(-1); sat = (mx - mn) / np.maximum(mx, 1)
        pale = ((sat < 0.2) & (mx > 105) & (B[..., 3] > 60)).astype(np.uint8)
        neck = int(ey1 + hh * 0.09); pale[:neck] = 0
        pale = cv2.morphologyEx(cv2.morphologyEx(pale, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
        _, l2, s2, _ = cv2.connectedComponentsWithStats(pale)
        pale = (l2 == 1 + np.argmax(s2[1:, 4])).astype(np.uint8)
        yb = y + h - top
        if who not in ("zap", "zippy"): pale[yb - int(hh * 0.088):] = 0   # that part is the plain slippers
        pj = feather(pale, 1.2)
        k2 = W / 672
        def out(a, name, q=88):
            return save(kb.resize(Image.fromarray(a), W), name, q)
        sizes = [out(B, who), out(zz, f"{who}-zzz"), 0, 0]
        sizes[2] = out(C, f"{who}-curl")
        pm = np.zeros((*pj.shape, 4), np.uint8); pm[..., 3] = (pj * 255).astype(np.uint8); sizes[3] = out(pm, f"{who}-pj", 70)
        info[who] = dict(top=round((y - top) * k2), foot=round(yb * k2), feetL=round((feet[0] - x0) * k2), feetR=round((feet[-1] - x0) * k2),
                         eyeY=round((ey0 + ey1) / 2 * k2), eyeX=round((ex0 + ex1) / 2 * k2), h=round(B.shape[0] * k2))
        print(who, info[who], sizes)
TMP.unlink()

def grid(sheet, names, cols, rows, width, pre):
    img = Image.open(SRC / f"{sheet}.webp").convert("RGB"); img.save(TMP); px = kb.key_out(TMP, edge_px=10); TMP.unlink()
    Hh, Ww = px.shape[:2]
    n, lab, st, ce = cv2.connectedComponentsWithStats((px[..., 3] > 30).astype(np.uint8))
    for i, nm in enumerate(names):
        keep = np.zeros((Hh, Ww), np.uint8)
        for k in range(1, n):
            if st[k, 4] > 60 and int(ce[k][1] // (Hh / rows)) * cols + int(ce[k][0] // (Ww / cols)) == i: keep |= (lab == k).astype(np.uint8)
        keep = cv2.dilate(keep, np.ones((5, 5), np.uint8)); one = px.copy(); one[..., 3] *= keep
        im = Image.fromarray(one); bb = im.getchannel("A").point(lambda v: 255 * (v > 12)).getbbox()
        im = kb.resize(im.crop(bb), width); print(pre + nm, im.size, save(im, pre + nm))
grid("hats", ["nightcap", "shower", "crown", "bunny", "fox", "waffle", "wizard", "mask"], 4, 2, 360, "hat-")
grid("slippers", ["bunny", "duck", "monster", "socks", "cupcake", "star"], 3, 2, 360, "slip-")

room = Image.open(SRC / "room.webp").convert("RGB"); R = room.resize((1680, 1120), Image.LANCZOS); print("room", save(R, "room", 86))
# the blanket, laid back over whoever is in bed. Points are on a 990-wide copy of the room.
k = 1680 / 990
hem = [(278, 360), (292, 322), (318, 300), (352, 287), (400, 280), (450, 276), (497, 275), (545, 276), (592, 280), (640, 287), (672, 300), (698, 322), (712, 360)]
big = Image.new("L", (3360, 2240)); ImageDraw.Draw(big).polygon([(x * k * 2, y * k * 2) for x, y in hem + [(780, 560), (210, 560)]], fill=255)
a = big.resize((1680, 1120), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2)); b = R.convert("RGBA"); b.putalpha(a); b.crop((356, 440, 1324, 960)).save(OUT / "blanket.webp", quality=86, method=6)
print(json.dumps(info))
