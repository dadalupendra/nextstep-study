#!/usr/bin/env python3
"""Remove obsolete floating Feedback/Facebook controls in published study pages.

Preserve the existing Feedback Center, administrator dashboard, source JLPT lessons,
and private feedback records. This is a navigation/appearance-only cleanup.
"""
from pathlib import Path
import re
import sys

root = Path(sys.argv[1] if len(sys.argv) > 1 else "public-site")
pages = [root / "index.html"]
for level in ("N1", "N2", "N3", "N4", "N5"):
    pages.extend((root / level).glob("*.html"))

script_re = re.compile(
    r'<script\b[^>]*\bsrc=["\\\'][^"\\\']*feedback/feedback-buttons\.js'
    r'(?:\?[^"\\\']*)?["\\\'][^>]*>\s*</script>\s*',
    re.IGNORECASE,
)

for page in pages:
    if not page.exists():
        raise SystemExit(f"Missing original page: {page}")
    original = page.read_text(encoding="utf-8")
    cleaned = script_re.sub("", original)
    if cleaned != original:
        page.write_text(cleaned, encoding="utf-8")
        print("Removed obsolete floating Feedback/Facebook script from", page.relative_to(root))
print("No floating Feedback/Facebook buttons injected. Existing Feedback Center remains available at /feedback/.")
