SNUGGAROOS artwork.

  images/characters/<name>.png        The seven Snuggaroos, full size, transparent background
  images/characters/web/<name>.webp   560px-wide copies the website uses (fast to load)
      baby-blanky, snack-attack, peek, story-roary, jumpin-jammies, nighty-light, boo

  To make these from new green-screen art, put the PNGs in ~/Downloads/snuggeroo characters/
  and run:  python3 tools/snuggaroos-cutouts.py      (needs: pip install opencv-python-headless numpy)
  That also refreshes the Peek and Boo pictures used by the Peek-a-Boo game (images/pillow-game/).

  images/pillow-patch.png             About page illustration
  images/fears-game/                  Catch the Fears and Fear Finder (see tools/key-fears.py)
  images/dream-maker/                 Dream Maker (see tools/key-dream-maker.py)
  images/mischief/                    Midnight Mischief (the Bed Heads game): cutouts made from
                                      images/mischief/originals/ by tools/key-mischief.py
  images/characters/zap.*, zippy.*    The Bed Heads (see tools/key-bedheads.py)
