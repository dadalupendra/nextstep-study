#!/usr/bin/env python3
"""Generate native Expo store icons from the repository's owned NextStep source icon.
PNG outputs are build artifacts, regenerated before validation or EAS upload."""
from pathlib import Path
from PIL import Image
import runpy

ROOT = Path(__file__).resolve().parents[2]
runpy.run_path(str(ROOT / "scripts" / "build-app-icons.py"), run_name="__main__")
src = ROOT / "icons" / "icon-512.png"
dest = ROOT / "native-expo" / "assets"
dest.mkdir(parents=True, exist_ok=True)
with Image.open(src) as image:
    out = image.convert("RGB").resize((1024,1024),Image.Resampling.LANCZOS)
    out.save(dest / "icon.png", optimize=True)
    # Padded foreground image supports Android adaptive icon safe center.
    foreground = Image.new("RGBA", (1024,1024),(0,0,0,0))
    inner=image.convert("RGBA").resize((690,690),Image.Resampling.LANCZOS)
    foreground.alpha_composite(inner,((1024-690)//2,(1024-690)//2))
    foreground.save(dest / "adaptive-icon.png",optimize=True)
for name in ("icon.png","adaptive-icon.png"):
    with Image.open(dest / name) as image:
        assert image.size==(1024,1024),name
        print(f"READY: native-expo/assets/{name} 1024x1024")
