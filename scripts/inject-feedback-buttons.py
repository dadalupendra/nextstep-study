#!/usr/bin/env python3
"""Remove legacy injected Feedback/Facebook floating docks from study pages.

This does not delete the standalone /feedback/ form, users' reports or admin data.
"""
from pathlib import Path
import re
import sys
root = Path(sys.argv[1] if len(sys.argv) > 1 else "public-site")
paths = [root / "index.html"]
for level in ("N1", "N2", "N3", "N4", "N5"):
    paths.extend((root / level).glob("*.html"))
pattern = re.compile(
    r"""<script\b[^>]*\bsrc=["'][^"']*feedback/feedback-buttons\.js(?:\?[^"']*)?["'][^>]*>\s*</script>\s*""",
    re.IGNORECASE
)
for path in paths:
    if not path.is_file():
        raise SystemExit(f"Study book missing: {path}")
    source = path.read_text(encoding="utf-8")
    edited = pattern.sub("", source)
    if edited != source:
        path.write_text(edited, encoding="utf-8")
        print("Removed floating feedback controls:", path.relative_to(root))
print("No floating Facebook/Feedback docks are injected on study pages.")
