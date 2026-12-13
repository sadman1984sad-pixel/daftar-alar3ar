#!/usr/bin/env python3
"""Build a daily M3U snapshot and verify each HLS/DASH manifest endpoint."""
from __future__ import annotations
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

SOURCES = [
    ("Nexonic Verified", "https://nexonic-technologies.github.io/nexonic-iptv/playlists/verified.m3u"),
    ("Broadcast Atlas Official", "https://broadcastatlas.com/official.m3u"),
]
MAX_CHANNELS = 1000
PROBE_WORKERS = 32
PROBE_TIMEOUT = 12

def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "SharafTV-Catalog/1.0"})
    with urllib.request.urlopen(req, timeout=35) as response:
        data = response.read(24 * 1024 * 1024 + 1)
    if len(data) > 24 * 1024 * 1024:
        raise RuntimeError("Playlist too large")
    text = data.decode("utf-8-sig", errors="replace")
    if "#EXTM3U" not in text[:300] or "#EXTINF" not in text:
        raise RuntimeError("Invalid M3U")
    return text

def parse(text: str, source_name: str):
    pending = None
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        if line.startswith("#EXTINF"):
            pending = line
            continue
        if line.startswith("#") or pending is None:
            continue
        if not line.startswith("https://") or not re.search(r"\\.(m3u8|mpd)(?:[?#]|$)", line, re.I):
            pending = None
            continue
        if re.search(r"(?:user-agent|http-user-agent|http-referrer|referer)\\s*=", pending, re.I):
            pending = None
            continue
        title = pending if 'group-title="' in pending else pending.replace(",", f' group-title="{source_name}",', 1)
        yield title, line
        pending = None

def probe(item):
    title, url = item
    try:
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (compatible; SharafTV-HealthCheck/1.0)", "Range": "bytes=0-4095"},
        )
        with urllib.request.urlopen(req, timeout=PROBE_TIMEOUT) as response:
            status = response.status
            sample = response.read(4096)
        if not 200 <= status < 300:
            return item, False, f"HTTP {status}"
        lower = sample.lstrip().lower()
        if url.split("?", 1)[0].lower().endswith(".m3u8") and b"#extm3u" not in lower[:512]:
            return item, False, "Response is not an HLS manifest"
        if url.split("?", 1)[0].lower().endswith(".mpd") and b"<mpd" not in lower[:1024]:
            return item, False, "Response is not a DASH manifest"
        return item, True, f"HTTP {status}"
    except Exception as exc:
        return item, False, str(exc)[:180]

def main():
    candidates, seen = [], set()
    for name, url in SOURCES:
        try:
            count = 0
            for item in parse(fetch(url), name):
                if item[1] in seen:
                    continue
                seen.add(item[1])
                candidates.append(item)
                count += 1
                if len(candidates) >= MAX_CHANNELS:
                    break
            print(f"{name}: {count} unique candidates")
        except Exception as exc:
            print(f"WARNING {name}: {exc}", file=sys.stderr)

    if not candidates:
        raise SystemExit("No stream candidates; refusing to replace the existing catalogue.")

    print(f"Testing {len(candidates)} HLS/DASH manifest URLs with {PROBE_WORKERS} workers...")
    active, failed = [], []
    with ThreadPoolExecutor(max_workers=PROBE_WORKERS) as pool:
        futures = [pool.submit(probe, item) for item in candidates]
        for future in as_completed(futures):
            item, ok, detail = future.result()
            if ok:
                active.append(item)
            else:
                failed.append((item[1], detail))

    # Keep source order stable after concurrent probes.
    active_urls = {url for _, url in active}
    active = [item for item in candidates if item[1] in active_urls]
    print(f"Endpoint verification: {len(active)} reachable manifests, {len(failed)} failed.")
    for url, reason in failed[:20]:
        print(f"UNREACHABLE {url} :: {reason}")
    if len(failed) > 20:
        print(f"... and {len(failed) - 20} additional failed endpoints.")

    if len(active) < 10:
        raise SystemExit("Fewer than 10 reachable manifests; refusing to replace the existing catalogue.")

    out = ["#EXTM3U"]
    for title, stream in active:
        out.extend((title, stream))
    Path("sharaf-tv-verified.m3u").write_text("\\n".join(out) + "\\n", encoding="utf-8")
    print(f"Wrote {len(active)} endpoint-verified streams.")
    
if __name__ == "__main__":
    main()
