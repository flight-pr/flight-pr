#!/usr/bin/env python3
"""Build lightweight, silent decorative loops from original sources.

Usage: python3 scripts/optimize-site-videos.py --ffmpeg /path/to/ffmpeg --sources /path/to/originals
The sources directory must contain home.mp4 and portfolio.mp4. Originals are retained.
"""
import argparse
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--ffmpeg", default="ffmpeg")
parser.add_argument("--sources", type=Path, required=True)
args = parser.parse_args()
output = Path(__file__).resolve().parents[1] / "public/media/optimized"
output.mkdir(parents=True, exist_ok=True)
for name, seconds in [("home", 12), ("portfolio", 16)]:
    source = args.sources / f"{name}.mp4"
    for variant, width, quality in [("desktop", 1280, "27" if name == "home" else "25"), ("mobile", 640, "28" if name == "home" else "26")]:
        subprocess.run([args.ffmpeg, "-hide_banner", "-loglevel", "warning", "-y", "-i", str(source),
                        "-t", str(seconds), "-an", "-map_metadata", "-1", "-vf", f"scale={width}:-2,fps=24",
                        "-c:v", "libx264", "-preset", "medium", "-crf", quality, "-pix_fmt", "yuv420p",
                        "-movflags", "+faststart", str(output / f"{name}-{variant}.mp4")], check=True)
    subprocess.run([args.ffmpeg, "-hide_banner", "-loglevel", "warning", "-y", "-ss", "1", "-i", str(source),
                    "-frames:v", "1", "-vf", "scale=1280:-2", "-c:v", "libwebp", "-quality", "82",
                    str(output / f"{name}-poster.webp")], check=True)
    print(f"{name}: " + ", ".join(f"{p.name}={p.stat().st_size:,} bytes" for p in output.glob(f"{name}-*")), flush=True)
