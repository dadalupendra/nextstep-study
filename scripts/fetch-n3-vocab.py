#!/usr/bin/env python3
"""Package verified OpenJLPT N3 study data, preferring the tracked local copy.

Publishing must not depend on an external mirror when the licensed N3 source
already lives in the repository. External download is a fallback only.
"""
import json
import pathlib
import sys
import urllib.request

destination = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public-site/N3/data/vocab.json")


def valid_source(data):
    return (
        isinstance(data, list)
        and len(data) >= 1000
        and all(
            isinstance(entry, dict)
            and str(entry.get("level", "")).upper() == "N3"
            and isinstance(entry.get("word"), str)
            and bool(entry["word"].strip())
            and isinstance(entry.get("reading"), str)
            and bool(entry["reading"].strip())
            and isinstance(entry.get("meanings"), list)
            and bool(entry["meanings"])
            for entry in data
        )
        and len({entry["word"] for entry in data}) == len(data)
    )


# The public-site folder is populated from the tracked N3/data/vocab.json.
# Never download over a valid local file merely to rebuild the same content.
if destination.is_file():
    try:
        entries = json.loads(destination.read_text(encoding="utf-8"))
        if valid_source(entries):
            print(f"PASS bundled N3 source: {len(entries)} unique verified words ({destination})")
            sys.exit(0)
        print("Existing N3 source failed validation; checking upstream mirrors.", file=sys.stderr)
    except (OSError, ValueError, TypeError) as exc:
        print(f"Bundled N3 source cannot be read: {exc}", file=sys.stderr)

urls = (
    "https://raw.githubusercontent.com/evanclan/OpenJLPT/main/data/json/vocab/n3.json",
    "https://cdn.jsdelivr.net/gh/evanclan/OpenJLPT@main/data/json/vocab/n3.json",
)
for url in urls:
    try:
        request = urllib.request.Request(
            url,
            headers={"User-Agent": "NextStepStudy-OpenJLPT-Attribution/1.0"},
        )
        with urllib.request.urlopen(request, timeout=35) as response:
            entries = json.loads(response.read())
        if not valid_source(entries):
            raise ValueError("N3 source invalid or contains duplicate/misattributed entries")
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(
            json.dumps(entries, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )
        print(f"PASS N3 fallback source: {len(entries)} words from {url}")
        sys.exit(0)
    except Exception as error:
        print(f"N3 source mirror unavailable ({url}): {error}", file=sys.stderr)

print("ERROR: No valid N3 source. Refusing to build a partial Book.", file=sys.stderr)
sys.exit(1)
