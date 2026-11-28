#!/usr/bin/env python3
"""Remove legacy floating social shortcuts from NextStep study books.

The standalone Feedback form/admin remain unchanged. Idempotent on repeat builds.
"""
from pathlib import Path
import re
import sys
root=Path(sys.argv[1] if len(sys.argv)>1 else "public-site")
pages=[root/"index.html"]
for level in ("N1","N2","N3","N4","N5"):
    pages.extend((root/level).glob("*.html"))
pattern=re.compile(r"""<script\b[^>]*\bsrc=["'][^"']*feedback/feedback-buttons\.js(?:\?[^"']*)?["'][^>]*>\s*</script>\s*""",re.I)
for page in pages:
    if not page.is_file(): raise SystemExit(f"Missing study page: {page}")
    src=page.read_text(encoding="utf-8")
    updated=pattern.sub("",src)
    if updated!=src:
        page.write_text(updated,encoding="utf-8")
        print("Removed old floating buttons:",page.relative_to(root))
print("No floating Feedback/Facebook docks on published study pages.")
