"""Build the personalised version's first-panel images:

    python3 for/build_hero.py

- img/felt-portrait.webp and img/felt-landscape.webp: plain felt, the same as the printed invitation's.
- img/monogram-pressed.webp: Rachel's R & G pressed into that felt, as a transparent image (the letters
  plus the soft shadow and fine lit edge around them), so the page can place it anywhere on the felt
  and still look pressed in. It's the same pressing as invite/build_backgrounds.py, worked out so it
  lays over any patch of felt: shadow and light become partly see-through colour.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "invite"))
import build_backgrounds as bb

DEPTH = 1.25       # between the printed invitation's two presses
LW = 1000          # letters' width in the image, in pixels
LIGHT = np.array([226, 238, 160], np.float32)


def stamp():
    lh = round(bb.LETTERS.height * LW / bb.LETTERS.width)
    letters = np.asarray(bb.LETTERS.resize((LW, lh), Image.LANCZOS)).astype(np.float32)
    pad = round(0.03 * LW)
    H, W = lh + 2 * pad, LW + 2 * pad
    patch = bb.felt(W * 2, H * 2)[H // 2:H // 2 + H, W // 2:W // 2 + W]   # felt for the letters' own colour
    a = np.zeros((H, W), np.float32); a[pad:pad + lh, pad:pad + LW] = letters[..., 3] / 255
    col = np.zeros((H, W, 3), np.float32); col[pad:pad + lh, pad:pad + LW] = letters[..., :3]
    sig = 0.06 * LW
    wsum = gaussian_filter(a, sig)[..., None] + 1e-4
    local = np.stack([gaussian_filter(col[..., c] * a, sig) for c in range(3)], -1) / wsum
    letters_rgb = bb.blur(patch, sig) + (col - local) * 1.15 - 4 * DEPTH
    d = max(1, round(0.0022 * LW * (1 + 0.6 * (DEPTH - 1))))
    shift = lambda m, dy, dx: np.roll(np.roll(m, dy, 0), dx, 1)
    shade = gaussian_filter(shift(a, -d, -d), 1.4 * d) * (1 - a)
    lit = gaussian_filter(shift(a, d, d), 0.6 * d) * (1 - a)
    s = 0.30 * DEPTH * shade                          # felt * (1 - s - l) + LIGHT * l, as in the invitation
    l = 0.35 * (1 + 0.8 * (DEPTH - 1)) * lit
    # Edge: alpha s + l of colour LIGHT * l / (s + l); then the letters over it with alpha a.
    alpha = (s + l) * (1 - a) + a
    premult = (LIGHT * l[..., None]) * (1 - a[..., None]) + letters_rgb * a[..., None]
    rgb = premult / np.maximum(alpha, 1e-4)[..., None]
    out = np.dstack([np.clip(rgb, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


if __name__ == "__main__":
    for name, (w, h) in {"portrait": (1080, 2340), "landscape": (2400, 1500)}.items():
        Image.fromarray(np.clip(bb.felt(w, h), 0, 255).astype(np.uint8)).save(HERE / "img" / f"felt-{name}.webp", quality=78, method=6)
    st = stamp()
    st.save(HERE / "img" / "monogram-pressed.webp", quality=90, method=6)
    print("monogram-pressed.webp", st.size)
