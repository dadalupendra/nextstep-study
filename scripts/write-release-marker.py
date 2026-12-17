#!/usr/bin/env python3
"""Create a deployment release marker. No user data or secrets in this file."""
import json, os, sys
from datetime import datetime, timezone
from pathlib import Path

out=Path(sys.argv[1]) if len(sys.argv)>1 else Path("public-site/release-info.json")
out.parent.mkdir(parents=True, exist_ok=True)
sha=os.environ.get("GITHUB_SHA","").strip()
if not sha or len(sha)<7:
    raise SystemExit("GITHUB_SHA missing: cannot mark release as published")
payload={"schema":1,"version":sha[:12],"commit":sha,
         "publishedAt":datetime.now(timezone.utc).isoformat(timespec="seconds"),
         "channel":"GitHub Pages"}
out.write_text(json.dumps(payload,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("Release marker created:",payload["version"])
