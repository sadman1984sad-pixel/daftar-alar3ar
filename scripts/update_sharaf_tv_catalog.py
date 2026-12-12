#!/usr/bin/env python3
"""Build a daily M3U snapshot from public directories that publish verified/official streams."""
from __future__ import annotations
import re
import sys
import urllib.request
from pathlib import Path
SOURCES = [
    ("Nexonic Verified", "https://nexonic-technologies.github.io/nexonic-iptv/playlists/verified.m3u"),
    ("Broadcast Atlas Official", "https://broadcastatlas.com/official.m3u"),
]
MAX_CHANNELS = 1000
def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "SharafTV-Catalog/1.0"})
    with urllib.request.urlopen(req, timeout=35) as response:
        data = response.read(24 * 1024 * 1024 + 1)
    if len(data) > 24 * 1024 * 1024: raise RuntimeError("Playlist too large")
    text = data.decode("utf-8-sig", errors="replace")
    if "#EXTM3U" not in text[:300] or "#EXTINF" not in text: raise RuntimeError("Invalid M3U")
    return text
def parse(text: str, source_name: str):
    pending = None
    for raw in text.splitlines():
        line = raw.strip()
        if not line: continue
        if line.startswith("#EXTINF"): pending = line; continue
        if line.startswith("#") or pending is None: continue
        if not line.startswith("https://") or not re.search(r"\.(m3u8|mpd)(?:[?#]|$)", line, re.I):
            pending = None; continue
        if re.search(r"(?:user-agent|http-user-agent|http-referrer|referer)\s*=", pending, re.I):
            pending = None; continue
        title = pending if 'group-title="' in pending else pending.replace(",", f' group-title="{source_name}",', 1)
        yield title, line
        pending = None
def main():
    merged, seen = [], set()
    for name, url in SOURCES:
        try:
            count = 0
            for title, stream in parse(fetch(url), name):
                if stream in seen: continue
                seen.add(stream); merged.append((title, stream)); count += 1
                if len(merged) >= MAX_CHANNELS: break
            print(f"{name}: {count} unique HLS/DASH entries")
        except Exception as exc:
            print(f"WARNING {name}: {exc}", file=sys.stderr)
    if len(merged) < 10: raise SystemExit("Too few verified streams; refusing to replace existing catalogue.")
    out = ["#EXTM3U"]
    for title, stream in merged: out.extend((title, stream))
    Path("sharaf-tv-verified.m3u").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"Wrote {len(merged)} streams")
if __name__ == "__main__": main()
