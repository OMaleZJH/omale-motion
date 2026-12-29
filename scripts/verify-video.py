#!/usr/bin/env python3
"""
omale-motion | Final MP4 Codec, Loudness & Visual Keyframe Verifier
-------------------------------------------------------------------
Verifies video/audio streams, measures mean/peak loudness via FFmpeg volumedetect,
and extracts evenly spaced verification frames directly from the rendered MP4.

Usage:
    python scripts/verify-video.py --input out/gpt-image-2.6-explainer.mp4 --frames-dir out/verify_frames
"""
from __future__ import annotations
import argparse
import json
import subprocess
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description="Verify rendered MP4 streams, loudness, and extract check frames.")
    parser.add_argument("--input", required=True, help="Path to rendered MP4 file")
    parser.add_argument("--frames-dir", default="out/verify_frames", help="Directory for extracted check frames")
    parser.add_argument("--samples", type=int, default=6, help="Number of evenly spaced verification frames")
    args = parser.parse_args()

    mp4 = Path(args.input).resolve()
    if not mp4.exists():
        raise SystemExit(f"Error: file not found: {mp4}")

    size_mb = mp4.stat().st_size / (1024 * 1024)
    probe_raw = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,sample_rate,channels",
            "-show_entries",
            "format=duration,bit_rate",
            "-of",
            "json",
            str(mp4),
        ],
        text=True,
    )
    probe = json.loads(probe_raw)
    duration = float(probe["format"]["duration"])
    print(f"File: {mp4.name} ({size_mb:.2f} MB, {duration:.2f}s)")
    for s in probe["streams"]:
        if s["codec_type"] == "video":
            print(f"  Video: {s['codec_name']} {s['width']}x{s['height']} @ {s['r_frame_rate']}fps ({s.get('pix_fmt')})")
        elif s["codec_type"] == "audio":
            print(f"  Audio: {s['codec_name']} {s.get('sample_rate')}Hz {s.get('channels')}ch")

    vol = subprocess.run(
        ["ffmpeg", "-i", str(mp4), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    for line in vol.stderr.splitlines():
        if "mean_volume" in line or "max_volume" in line:
            print(" ", line.strip().split("]")[-1].strip())

    frames_dir = Path(args.frames_dir).resolve()
    frames_dir.mkdir(parents=True, exist_ok=True)
    for i in range(args.samples):
        ts = duration * (i + 0.5) / args.samples
        out_png = frames_dir / f"check_{i+1:02d}_{ts:.1f}s.png"
        subprocess.run(
            ["ffmpeg", "-y", "-ss", f"{ts:.2f}", "-i", str(mp4), "-frames:v", "1", str(out_png)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    print(f"Extracted {args.samples} verification frames -> {frames_dir}")


if __name__ == "__main__":
    main()
