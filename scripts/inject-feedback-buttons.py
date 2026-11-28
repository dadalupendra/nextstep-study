#!/usr/bin/env python3
"""Keep study screens free of floating Facebook/Feedback shortcuts.

The standalone /feedback/ page and its administrative logic remain available.
When a page is rebuilt, strip legacy injected dock scripts idempotently.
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
    re.IGNORECASE,
)
for file in paths:
    if not file.is_file():
        raise SystemExit(f"Missing existing JLPT study page: {file}")
    content = file.read_text(encoding="utf-8")
    updated = pattern.sub("", content)
    if updated != content:
        file.write_text(updated, encoding="utf-8")
        print("Removed legacy floating shortcuts:", file.relative_to(root))
print("Study screens contain no injected Feedback/Facebook floating actions.")
