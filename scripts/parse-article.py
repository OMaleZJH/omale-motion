#!/usr/bin/env python3
"""
omale-motion | Article & Media Extractor
----------------------------------------
Extracts clean UTF-8 text, images, and GIFs from a WeChat Official Account article
(or standard HTML article), and automatically splits any GIF into deterministic
PNG frame sequences via FFmpeg for smooth, multi-speed Remotion playback.

Usage:
    python scripts/parse-article.py \
        --url "https://mp.weixin.qq.com/s/..." \
        --out-dir "public/projects/my-video"
"""
from __future__ import annotations
import argparse
import html
import json
import re
import subprocess
import urllib.request
from pathlib import Path

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
}


def fetch_html(url: str) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as resp:
        return resp.read().decode("utf-8", errors="replace")


def get_meta(raw_html: str, name: str) -> str:
    m = re.search(rf'<meta\s+(?:property|name)="{re.escape(name)}"\s+content="([^"]*)"', raw_html)
    return html.unescape(m.group(1)).strip() if m else ""


def extract_body_html(raw_html: str) -> str:
    # Prefer WeChat js_content container
    idx = raw_html.find('id="js_content"')
    if idx != -1:
        start = raw_html.find(">", idx) + 1
        end = len(raw_html)
        for marker in (
            'id="js_tags"',
            'class="rich_media_tool"',
            'id="content_bottom_area"',
            'id="js_pc_qr_code"',
            "<script nonce=",
        ):
            pos = raw_html.find(marker, start)
            if pos != -1 and pos < end:
                end = pos
        return raw_html[start:end]

    # Generic fallback: <article> or <body>
    m = re.search(r"<article[^>]*>(.*?)</article>", raw_html, flags=re.S | re.I)
    if m:
        return m.group(1)
    m = re.search(r"<body[^>]*>(.*?)</body>", raw_html, flags=re.S | re.I)
    return m.group(1) if m else raw_html


def split_gif_frames(gif_path: Path, frames_dir: Path) -> list[str]:
    frames_dir.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(gif_path), "-vsync", "0", str(frames_dir / "frame_%02d.png")],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    return sorted(p.name for p in frames_dir.glob("frame_*.png"))


def main():
    parser = argparse.ArgumentParser(description="Extract article text, images, and split GIF frames for Remotion.")
    parser.add_argument("--url", required=True, help="Source article URL (WeChat mp.weixin.qq.com or standard web page)")
    parser.add_argument("--out-dir", required=True, help="Output directory for downloaded media and article.json")
    parser.add_argument("--skip-media", action="store_true", help="Only extract article text without downloading images")
    args = parser.parse_args()

    out_dir = Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    print(f"Fetching: {args.url}")
    raw_html = fetch_html(args.url)
    title = get_meta(raw_html, "og:title") or get_meta(raw_html, "twitter:title")
    author = get_meta(raw_html, "author")
    desc = get_meta(raw_html, "og:description")

    chunk = extract_body_html(raw_html)
    img_urls: list[str] = []

    def repl_img(match: re.Match) -> str:
        tag = match.group(0)
        m_url = re.search(r'data-src="([^"]+)"', tag) or re.search(r'src="([^"]+)"', tag)
        if m_url:
            u = html.unescape(m_url.group(1))
            if u.startswith("//"):
                u = "https:" + u
            if u.startswith("http"):
                img_urls.append(u)
                return f"\n[IMAGE_{len(img_urls)}]\n"
        return ""

    cleaned = re.sub(r"<script[^>]*>.*?</script>", "", chunk, flags=re.S | re.I)
    cleaned = re.sub(r"<style[^>]*>.*?</style>", "", cleaned, flags=re.S | re.I)
    cleaned = re.sub(r"<img[^>]+>", repl_img, cleaned, flags=re.I)
    cleaned = re.sub(r"<(?:p|section|br|div|h[1-6]|li|tr)[^>]*>", "\n", cleaned, flags=re.I)
    cleaned = re.sub(r"<[^>]+>", "", cleaned)
    cleaned = html.unescape(cleaned)
    lines = [re.sub(r"\s+", " ", line).strip() for line in cleaned.splitlines()]
    lines = [l for l in lines if l and l != "预览时标签不可点"]

    downloaded = []
    if not args.skip_media:
        for idx, img_url in enumerate(img_urls, 1):
            lower = img_url.lower()
            ext = "gif" if ("wx_fmt=gif" in lower or "mmbiz_gif" in lower or lower.endswith(".gif")) else (
                "png" if ("wx_fmt=png" in lower or lower.endswith(".png")) else "jpg"
            )
            dst = out_dir / f"img_{idx}.{ext}"
            try:
                req = urllib.request.Request(img_url, headers={**HEADERS, "Referer": args.url})
                data = urllib.request.urlopen(req, timeout=20).read()
                dst.write_bytes(data)
                entry = {"index": idx, "file": dst.name, "bytes": len(data), "url": img_url}
                if ext == "gif":
                    frames_sub = out_dir / f"gif_{idx}_frames"
                    frames = split_gif_frames(dst, frames_sub)
                    entry["gifFramesDir"] = frames_sub.name
                    entry["gifFrameCount"] = len(frames)
                    print(f"  Saved {dst.name} ({len(data)} bytes) -> split into {len(frames)} PNG frames")
                else:
                    print(f"  Saved {dst.name} ({len(data)} bytes)")
                downloaded.append(entry)
            except Exception as exc:
                print(f"  [WARN] Failed to download image #{idx}: {exc}")

    result = {
        "sourceUrl": args.url,
        "title": title,
        "author": author,
        "description": desc,
        "lines": lines,
        "media": downloaded,
    }
    (out_dir / "article.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "article.txt").write_text(
        f"TITLE: {title}\nAUTHOR: {author}\nDESC: {desc}\n\n" + "\n".join(lines) + "\n",
        encoding="utf-8",
    )
    print(f"Done! Title: {title} | {len(lines)} lines | {len(downloaded)} media files -> {out_dir}")


if __name__ == "__main__":
    main()
