Peek-a-Boo! artwork.

HOW IT WORKS
  originals/<name>.png   The art on a flat bright-green (#00FF00) background, plus
                         originals/background.png (the bedroom). Keep these.
  <name>.webp            Game-ready copies: green removed, trimmed, resized.
  background.jpg         The bedroom the game is played in.

  To turn new or updated originals into game-ready files, run (needs: pip install pillow numpy):
    python3 tools/key-peekaboo.py

  The pillows are placed on the bed in js/peekaboo.js (BACK_ROW and FRONT_ROW, measured as % of
  the bedroom picture). If you swap in a different bedroom, those spots need measuring again.

The game looks for these (anything missing is drawn with a simple stand-in):

  background.jpg         The bedroom (made from originals/background.png).
  pillow.webp            The pillow everyone hides under.

  peek-searching.webp    Looking around
  peek-hmm.webp          "Hmm, not here"
  peek-startled.webp     Jumping with fright
  peek-fallen.webp       Tumbled over, dazed
  peek-cheer.webp        Cheering

  boo-pop.webp           Bursting out with a big "BOO!"
  boo-giggle.webp        Giggling
  boo-peek.webp          Just the top of Boo's head, peeking over a pillow (the hint)

The silly items under the wrong pillows (duck, sock, toast, snail, toothbrush, slipper,
teddy, fish) are drawn in code in js/peekaboo.js. To use artwork instead, add a transparent
item-duck.png, item-sock.png, item-toast.png, item-snail.png, item-toothbrush.png,
item-slipper.png, item-teddy.png or item-fish.png here.

Tip for new poses: keep every Peek pose on the same size canvas with the feet in the same place
(same for Boo), so swapping poses doesn't make them jump around.

Optional voice clips (in the audio/ folder at the top of the site):
  audio/boo.mp3          Someone shouting "BOO!"
  audio/giggle.mp3       A giggle
