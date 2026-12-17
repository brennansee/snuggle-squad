"""Make the Midnight Mischief game art web-ready.

Reads   images/mischief/originals/<name>.(png|webp)   (on a bright-green screen)
Writes  images/mischief/<name>.webp                   (transparent, trimmed, resized)

Uses the same key as tools/key-bedheads.py. Pictures with Zap's coral fur also get the
hair-tip clean-up (coral blended with the green into a yellow-green fringe).

    pip install pillow numpy
    python3 tools/key-mischief.py
"""
import importlib.util
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "images" / "mischief"
spec = importlib.util.spec_from_file_location("key_bedheads", ROOT / "tools" / "key-bedheads.py")
kb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kb)

# name -> (largest width to keep, coral fur in the picture?)
ART = {
    "zap-shhh": (480, True), "zap-caught": (480, True),
    "zippy-zoom": (620, False), "zippy-caught": (520, False),
    "bedheads-yawn": (760, True), "bedheads-asleep": (760, True), "bedheads-morning": (820, True),
    "nighty-lantern": (520, False),
}
# the star lantern's warm glow blends into the green; treat that glow as lantern light over the screen
GLOW = {"nighty-lantern": dict(fringe=True, fringe_color=(255, 222, 110), fringe_hues=(58, 125), edge_px=110)}


def main():
    for name, (width, coral) in ART.items():
        src = next((DIR / "originals").glob(f"{name}.*"))
        opts = GLOW.get(name, dict(fringe=coral, edge_px=12 if "zap" in name else 25))
        rgba = Image.fromarray(kb.key_out(src, **opts))
        box = rgba.getchannel("A").point(lambda x: 255 if x > 12 else 0).getbbox()
        pad = 8
        box = (max(box[0] - pad, 0), max(box[1] - pad, 0), min(box[2] + pad, rgba.width), min(box[3] + pad, rgba.height))
        img = kb.resize(rgba.crop(box), width)
        out = DIR / f"{name}.webp"
        img.save(out, "WEBP", quality=90, method=6)
        print(f"{out.relative_to(ROOT)}  {img.width}x{img.height}  {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
