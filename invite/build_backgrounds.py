"""Build the printed invitation's felt backgrounds at 300 dpi: a front and a back for each size.

    python3 invite/build_backgrounds.py

The felt comes from the phone artwork. On the front, Rachel's transparent R & G
(src/monogram-transparent.webp) is laid onto that same felt with a soft pressed edge, so the
whole card shares one texture. Each side of the PDF is one flat image with no transparency.
Sizes include the printer's bleed.
"""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SIZES = {  # name: (trim width mm, trim height mm, bleed mm)
    "5x7": (127, 178, 3),  # 5 x 7 inch card, file 133 x 184 mm
}
# Front versions: how deeply the R & G is pressed in (1 = the original, softer press).
DEPTHS = {"": 1.0, "-deep": 1.5}
MONO_WIDTH = 0.60   # letters as a share of the trim width
MONO_TOP = 0.15     # top of the letters as a share of the trim height
MM = 300 / 25.4

LETTERS = Image.open(HERE / "src" / "monogram-transparent.webp").convert("RGBA")
LETTERS = LETTERS.crop(LETTERS.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox())
PHONE = Image.open(ROOT / "img" / "hero-portrait.webp").convert("RGB")


def blur(x, sigma):
    return np.stack([gaussian_filter(x[..., c], sigma) for c in range(3)], -1)


def _join(a, b, overlap, axis):
    """Join two felt tiles along an axis with a soft blend that keeps the grain's contrast."""
    if axis == 1:
        return _join(a.transpose(1, 0, 2), b.transpose(1, 0, 2), overlap, 0).transpose(1, 0, 2)
    t = np.linspace(0, 1, overlap)[:, None, None]
    wa, wb = 1 - t, t
    A, B = a[-overlap:], b[:overlap]
    lowA, lowB = blur(A, 12), blur(B, 12)
    detail = ((A - lowA) * wa + (B - lowB) * wb) / np.sqrt(wa ** 2 + wb ** 2)
    mid = lowA * wa + lowB * wb + detail
    return np.concatenate([a[:-overlap], mid, b[overlap:]], 0)


def felt(w, h):
    big = PHONE.resize((1600, round(PHONE.height * 1600 / PHONE.width)), Image.LANCZOS)
    a = np.asarray(big).astype(np.float32)
    plain = a[int(a.shape[0] * 0.66):]                       # the plain felt below the phone monogram
    # That lower felt sits in shadow; lift it to the colour of the felt around the phone monogram.
    upper = a[int(a.shape[0] * 0.05):int(a.shape[0] * 0.6)].reshape(-1, 3).mean(0)
    plain = plain * (upper / plain.reshape(-1, 3).mean(0))
    # Even out its broad light so tiles meet at the same brightness.
    plain = plain - blur(plain, 150) + plain.reshape(-1, 3).mean(0)
    overlap = 260
    # Stack tiles downwards (each one flipped side to side, so neighbours never mirror each other),
    # then across (each flipped top to bottom).
    col, i = plain, 1
    while col.shape[0] < h:
        col = _join(col, plain[:, ::-1] if i % 2 else plain, overlap, 0); i += 1
    col = col[:h]
    row, j = col, 1
    while row.shape[1] < w:
        row = _join(row, col[::-1] if j % 2 else col, overlap, 1); j += 1
    return row[:, :w]


def front(w, h, trim_w, bleed, depth=1.0):
    base = felt(w, h)
    # Letters, scaled so they span MONO_WIDTH of the trim width, centred.
    lw = round(MONO_WIDTH * trim_w)
    lh = round(LETTERS.height * lw / LETTERS.width)
    letters = np.asarray(LETTERS.resize((lw, lh), Image.LANCZOS)).astype(np.float32)
    x0 = (w - lw) // 2
    y0 = round(bleed + MONO_TOP * (h - 2 * bleed))
    pad = round(0.03 * lw)                      # room for the pressed edge around the letters
    region = base[y0 - pad:y0 + lh + pad, x0 - pad:x0 + lw + pad]
    a = np.zeros(region.shape[:2], np.float32)
    a[pad:pad + lh, pad:pad + lw] = letters[..., 3] / 255
    col = np.zeros_like(region)
    col[pad:pad + lh, pad:pad + lw] = letters[..., :3]

    # The artwork is lit from the top left, so the & and G are darker than the R. Remove that broad
    # lighting and give the letters the felt's own colour, keeping their fine detail and bevel.
    sig = 0.06 * lw
    wsum = gaussian_filter(a, sig)[..., None] + 1e-4
    local = np.stack([gaussian_filter(col[..., c] * a, sig) for c in range(3)], -1) / wsum
    letters_rgb = blur(region, sig) + (col - local) * 1.15 - 4 * depth   # a touch deeper than the felt

    # Pressed into the felt: a soft shadow just above-left of each edge, a fine lit edge below-right.
    d = max(1, round(0.0022 * lw * (1 + 0.6 * (depth - 1))))
    shift = lambda m, dy, dx: np.roll(np.roll(m, dy, 0), dx, 1)
    shade = (gaussian_filter(shift(a, -d, -d), 1.4 * d) * (1 - a))[..., None]
    lit = (gaussian_filter(shift(a, d, d), 0.6 * d) * (1 - a))[..., None]
    out = region * (1 - 0.30 * depth * shade) + (np.array([226, 238, 160]) - region) * (0.35 * (1 + 0.8 * (depth - 1)) * lit)
    out = out * (1 - a[..., None]) + letters_rgb * a[..., None]
    base[y0 - pad:y0 + lh + pad, x0 - pad:x0 + lw + pad] = out
    return base


def save(a, path):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(path, quality=90, dpi=(300, 300))


if __name__ == "__main__":
    for name, (tw, th, b) in SIZES.items():
        w, h = round((tw + 2 * b) * MM), round((th + 2 * b) * MM)
        for suffix, depth in DEPTHS.items():
            save(front(w, h, tw * MM, b * MM, depth), HERE / f"front-{name}{suffix}.jpg")
        save(felt(w, h), HERE / f"back-{name}.jpg")
        print(f"{name}: {w} x {h} px")
