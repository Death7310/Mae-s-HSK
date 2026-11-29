"""Make build/icon-mac.png from the app icon: python3 desktop/build/mac-icon.py

macOS draws app icons as given, so a full-square picture looks oversized in the
Dock. Apple's icon grid is a rounded square of 824 px, corner radius 185 px,
centred in a transparent 1024 px canvas.
"""
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
CANVAS, BODY, RADIUS, SCALE = 1024, 824, 185, 4  # SCALE: draw the mask larger, shrink it for smooth edges

icon = Image.open(HERE.parents[1] / "app/assets/icon-only.png").convert("RGBA").resize((BODY, BODY), Image.LANCZOS)
mask = Image.new("L", (BODY * SCALE, BODY * SCALE), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, BODY * SCALE - 1, BODY * SCALE - 1), RADIUS * SCALE, fill=255)
out = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
out.paste(icon, ((CANVAS - BODY) // 2,) * 2, mask.resize((BODY, BODY), Image.LANCZOS))
out.save(HERE / "icon-mac.png", optimize=True)
