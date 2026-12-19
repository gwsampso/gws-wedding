"""Build the printed invitation's felt backgrounds at 300 dpi: a front and a back for each size.

    python3 invite/build_backgrounds.py

The front bakes Rachel's R & G artwork (src/monogram-felt.webp) into plain felt taken from the
phone artwork, so each side of the PDF is one flat image with no transparency. Sizes include
the printer's bleed.
"""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SIZES = {  # name: (trim width mm, trim height mm, bleed mm)
    "A5": (148, 210, 5),   # Officeworks invitation, file 158 x 220 mm
    "A6": (105, 148, 5),   # Officeworks invitation, file 115 x 158 mm
    "5x7": (127, 178, 3),  # 5 x 7 inch, for other printers, file 133 x 184 mm
}
MONO_WIDTH = 0.60   # letters as a share of the trim width
MONO_TOP = 0.15     # top of the letters as a share of the trim height
MM = 300 / 25.4

MONOGRAM = np.asarray(Image.open(HERE / "src" / "monogram-felt.webp").convert("RGB")).astype(np.float32)
LETTERS = (216, 932, 136, 753)          # x0, x1, y0, y1 of the letters in that image
PHONE = Image.open(ROOT / "img" / "hero-portrait.webp").convert("RGB")


def blur(x, sigma):
    return np.stack([gaussian_filter(x[..., c], sigma) for c in range(3)], -1)


def felt(w, h):
    big = PHONE.resize((1600, round(PHONE.height * 1600 / PHONE.width)), Image.LANCZOS)
    a = np.asarray(big).astype(np.float32)
    plain = a[int(a.shape[0] * 0.66):]                       # the plain felt below the phone monogram
    # That lower felt sits in shadow; lift it to the colour of the felt around the phone monogram.
    upper = a[int(a.shape[0] * 0.05):int(a.shape[0] * 0.6)].reshape(-1, 3).mean(0)
    plain = plain * (upper / plain.reshape(-1, 3).mean(0))
    col, i = [], 0
    while sum(r.shape[0] for r in col) < h:
        col.append(plain if i % 2 == 0 else plain[::-1]); i += 1
    col = np.concatenate(col, 0)[:h]
    row, j = [], 0
    while sum(c.shape[1] for c in row) < w:
        row.append(col if j % 2 == 0 else col[:, ::-1]); j += 1
    return np.concatenate(row, 1)[:, :w]


def front(w, h, trim_w, bleed):
    base = felt(w, h)
    mx, my = 110, 90                                      # felt kept around the letters
    x0, x1, y0, y1 = LETTERS
    patch = MONOGRAM[y0 - my:y1 + my, x0 - mx:x1 + mx]
    s = MONO_WIDTH * trim_w / (x1 - x0)
    pw, ph = round(patch.shape[1] * s), round(patch.shape[0] * s)
    patch = np.asarray(Image.fromarray(patch.astype(np.uint8)).resize((pw, ph), Image.LANCZOS)).astype(np.float32)
    px = (w - pw) // 2
    py = round(bleed + MONO_TOP * (h - 2 * bleed) - my * s)
    region = base[py:py + ph, px:px + pw]
    # Keep the patch's fine detail (letters and grain) but take the broad light and colour from the base.
    sigma = 45 * s
    merged = blur(region, sigma) + (patch - blur(patch, sigma))
    # Feather the edges so the patch melts into the felt around it.
    yy, xx = np.mgrid[0:ph, 0:pw]
    edge = np.minimum(np.minimum(xx / (mx * s), (pw - 1 - xx) / (mx * s)),
                      np.minimum(yy / (my * s), (ph - 1 - yy) / (my * s))).clip(0, 1)
    edge = (edge * edge * (3 - 2 * edge))[..., None]
    base[py:py + ph, px:px + pw] = region * (1 - edge) + merged * edge
    return base


def save(a, path):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(path, quality=90, dpi=(300, 300))


if __name__ == "__main__":
    for name, (tw, th, b) in SIZES.items():
        w, h = round((tw + 2 * b) * MM), round((th + 2 * b) * MM)
        save(front(w, h, tw * MM, b * MM), HERE / f"front-{name}.jpg")
        save(felt(w, h), HERE / f"back-{name}.jpg")
        print(f"{name}: {w} x {h} px")
