#!/usr/bin/env python3
"""
Convert a Medium data export (posts/*.html) into clean Jekyll Markdown posts
inside _posts/ using only the Python 3 standard library.

Usage:
    python scripts/import_medium_export.py path/to/medium-export/posts
    python scripts/import_medium_export.py medium-export/posts --download-images --canonical
"""

from __future__ import annotations

import argparse
import html
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path


def slugify(text: str) -> str:
    slug = text.lower().strip()
    slug = re.sub(r"[^\w\s-]", "", slug)
    slug = re.sub(r"[\s_-]+", "-", slug)
    return slug.strip("-") or "untitled"


def yaml_escape(text: str) -> str:
    cleaned = re.sub(r"\s+", " ", text or "").strip()
    cleaned = cleaned.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{cleaned}"'


class MediumPostParser(HTMLParser):
    """Extract metadata and convert Medium's Microformats2 HTML body to Markdown."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=False)
        self.title = ""
        self.subtitle = ""
        self.published_iso = ""
        self.canonical_url = ""
        self.first_image = ""

        self._in_header = False
        self._in_footer = False
        self._in_body = False
        self._capture_target: str | None = None
        self._capture_buf: list[str] = []

        self._tag_stack: list[tuple[str, dict[str, str]]] = []
        self._list_stack: list[tuple[str, int]] = []
        self._in_pre = False
        self._pre_lang = ""
        self._pre_buf: list[str] = []
        self._in_code_inline = False
        self._in_blockquote = False
        self._in_figcaption = False
        self._link_stack: list[tuple[str, list[str]]] = []
        self._skip_graf = False
        self._skip_depth = 0
        self._seen_body_title = False
        self._seen_body_subtitle = False

        self.md_parts: list[str] = []

    def _emit(self, text: str) -> None:
        if self._link_stack:
            self._link_stack[-1][1].append(text)
        elif self._in_pre:
            self._pre_buf.append(text)
        else:
            self.md_parts.append(text)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = {k: (v or "") for k, v in attrs}
        classes = attr_map.get("class", "").split()
        self._tag_stack.append((tag, attr_map))

        if tag == "header":
            self._in_header = True
            return
        if tag == "footer":
            self._in_footer = True
            return
        if "e-content" in classes:
            self._in_body = True
            return

        if self._in_footer:
            return

        if "p-name" in classes and not self.title:
            self._capture_target = "title"
            self._capture_buf = []
            return
        if "p-summary" in classes and not self.subtitle:
            self._capture_target = "subtitle"
            self._capture_buf = []
            return
        if tag == "time" and "dt-published" in classes:
            if attr_map.get("datetime"):
                self.published_iso = attr_map["datetime"]
            else:
                self._capture_target = "published"
                self._capture_buf = []
            return
        if tag == "a" and "u-canonical" in classes:
            self.canonical_url = attr_map.get("href", "")
            return
        if tag == "link" and attr_map.get("rel") == "canonical":
            self.canonical_url = attr_map.get("href", "")
            return

        if not self._in_body:
            return

        if self._skip_graf:
            self._skip_depth += 1
            return

        # Skip duplicate Medium title / subtitle inside e-content
        if "graf--title" in classes and not self._seen_body_title:
            self._seen_body_title = True
            self._skip_graf = True
            self._skip_depth = 1
            if not self.title:
                self._capture_target = "title"
                self._capture_buf = []
            return
        if "graf--subtitle" in classes and not self._seen_body_subtitle:
            self._seen_body_subtitle = True
            self._skip_graf = True
            self._skip_depth = 1
            if not self.subtitle:
                self._capture_target = "subtitle"
                self._capture_buf = []
            return

        if tag == "pre":
            self._in_pre = True
            self._pre_lang = attr_map.get("data-code-block-lang", "").strip()
            self._pre_buf = []
            return

        if self._in_pre:
            if tag == "br":
                self._pre_buf.append("\n")
            return

        if tag in ("h1", "h2"):
            self._emit("\n\n## ")
        elif tag == "h3":
            self._emit("\n\n### ")
        elif tag == "h4":
            self._emit("\n\n#### ")
        elif tag == "p":
            if self._in_blockquote:
                self._emit("\n> ")
            else:
                self._emit("\n\n")
        elif tag == "blockquote":
            self._in_blockquote = True
            self._emit("\n\n> ")
        elif tag == "hr":
            self._emit("\n\n---\n\n")
        elif tag == "br":
            self._emit("  \n")
        elif tag == "ul":
            self._list_stack.append(("ul", 0))
            self._emit("\n")
        elif tag == "ol":
            self._list_stack.append(("ol", 0))
            self._emit("\n")
        elif tag == "li":
            indent = "  " * max(0, len(self._list_stack) - 1)
            if self._list_stack and self._list_stack[-1][0] == "ol":
                kind, idx = self._list_stack[-1]
                idx += 1
                self._list_stack[-1] = (kind, idx)
                self._emit(f"\n{indent}{idx}. ")
            else:
                self._emit(f"\n{indent}- ")
        elif tag in ("strong", "b"):
            self._emit("**")
        elif tag in ("em", "i"):
            self._emit("*")
        elif tag == "code":
            self._in_code_inline = True
            self._emit("`")
        elif tag == "a":
            href = attr_map.get("href", "")
            self._link_stack.append((href, []))
        elif tag == "img":
            src = attr_map.get("src", "")
            alt = attr_map.get("alt", "").replace('"', "'")
            if src:
                if not self.first_image:
                    self.first_image = src
                self._emit(f"\n\n![{alt}]({src})\n")
        elif tag == "figcaption":
            self._in_figcaption = True
            self._emit("\n*")

    def handle_endtag(self, tag: str) -> None:
        if self._tag_stack:
            self._tag_stack.pop()

        if tag == "header":
            self._in_header = False
            return
        if tag == "footer":
            self._in_footer = False
            return

        if self._capture_target and tag in ("h1", "h2", "h3", "h4", "p", "time"):
            value = re.sub(r"\s+", " ", "".join(self._capture_buf)).strip()
            if self._capture_target == "title" and not self.title:
                self.title = value
            elif self._capture_target == "subtitle" and not self.subtitle:
                self.subtitle = value
            elif self._capture_target == "published" and not self.published_iso:
                self.published_iso = value
            self._capture_target = None
            self._capture_buf = []

        if self._skip_graf:
            self._skip_depth -= 1
            if self._skip_depth <= 0:
                self._skip_graf = False
                self._skip_depth = 0
            return

        if not self._in_body or self._in_footer:
            return

        if tag == "pre" and self._in_pre:
            code_text = "".join(self._pre_buf).strip("\n")
            fence_lang = self._pre_lang if re.match(r"^[a-zA-Z0-9_+-]+$", self._pre_lang) else ""
            self._in_pre = False
            self._pre_lang = ""
            self._pre_buf = []
            self._emit(f"\n\n```{fence_lang}\n{code_text}\n```\n\n")
            return

        if self._in_pre:
            return

        if tag == "blockquote":
            self._in_blockquote = False
            self._emit("\n\n")
        elif tag in ("ul", "ol"):
            if self._list_stack:
                self._list_stack.pop()
            self._emit("\n\n")
        elif tag in ("strong", "b"):
            self._emit("**")
        elif tag in ("em", "i"):
            self._emit("*")
        elif tag == "code" and self._in_code_inline:
            self._in_code_inline = False
            self._emit("`")
        elif tag == "a" and self._link_stack:
            href, buf = self._link_stack.pop()
            label = "".join(buf).strip() or href
            self._emit(f"[{label}]({href})")
        elif tag == "figcaption" and self._in_figcaption:
            self._in_figcaption = False
            self._emit("*\n\n")

    def handle_data(self, data: str) -> None:
        if self._capture_target:
            self._capture_buf.append(data)
        if not self._in_body or self._in_footer or self._skip_graf:
            return
        if self._in_pre:
            self._emit(data)
        else:
            self._emit(re.sub(r"[ \t\r\n]+", " ", data))

    def handle_entityref(self, name: str) -> None:
        self.handle_data(html.unescape(f"&{name};"))

    def handle_charref(self, name: str) -> None:
        self.handle_data(html.unescape(f"&#{name};"))


def parse_date(iso_str: str, filename: str) -> datetime:
    if iso_str:
        cleaned = iso_str.strip().replace("Z", "+00:00")
        try:
            return datetime.fromisoformat(cleaned)
        except ValueError:
            pass
    m = re.match(r"^(\d{4}-\d{2}-\d{2})", filename)
    if m:
        return datetime.strptime(m.group(1), "%Y-%m-%d")
    return datetime.now()


def download_image(url: str, dest_dir: Path, repo_root: Path, index: int) -> str:
    parsed = urllib.parse.urlparse(url)
    ext = Path(parsed.path).suffix.lower()
    if ext not in {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"}:
        ext = ".png"
    dest_dir.mkdir(parents=True, exist_ok=True)
    filename = f"img-{index}{ext}"
    target = dest_dir / filename
    if not target.exists():
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            target.write_bytes(resp.read())
    return "/" + target.relative_to(repo_root).as_posix()


def convert_file(
    html_path: Path,
    posts_out: Path,
    repo_root: Path,
    include_canonical: bool,
    download_images: bool,
) -> Path:
    raw = html_path.read_text(encoding="utf-8", errors="replace")
    parser = MediumPostParser()
    parser.feed(raw)

    title = parser.title or html_path.stem
    dt = parse_date(parser.published_iso, html_path.name)
    date_prefix = dt.strftime("%Y-%m-%d")
    date_yaml = dt.strftime("%Y-%m-%d %H:%M:%S +0530")
    slug = slugify(title)

    body = "".join(parser.md_parts)
    body = re.sub(r"\n{3,}", "\n\n", body).strip() + "\n"

    if download_images:
        img_dir = repo_root / "assets" / "images" / "posts" / slug
        urls = list(dict.fromkeys(re.findall(r"!\[[^\]]*\]\((https?://[^)]+)\)", body)))
        for idx, url in enumerate(urls, start=1):
            try:
                local_path = download_image(url, img_dir, repo_root, idx)
                body = body.replace(url, local_path)
            except Exception as exc:
                print(f"  [warn] failed to download {url}: {exc}", file=sys.stderr)

    front_matter = [
        "---",
        f"title: {yaml_escape(title)}",
    ]
    if parser.subtitle:
        front_matter.append(f"subtitle: {yaml_escape(parser.subtitle)}")
    front_matter.append(f"date: {date_yaml}")
    if include_canonical and parser.canonical_url:
        front_matter.append(f"canonical_url: {yaml_escape(parser.canonical_url)}")
    front_matter.append("---")

    out_path = posts_out / f"{date_prefix}-{slug}.md"
    out_path.write_text("\n".join(front_matter) + "\n\n" + body, encoding="utf-8")
    return out_path


def main() -> int:
    ap = argparse.ArgumentParser(description="Convert Medium export HTML posts to Jekyll Markdown.")
    ap.add_argument("export_posts_dir", help="Path to extracted Medium export 'posts' directory")
    ap.add_argument("--include-drafts", action="store_true", help="Also convert draft_*.html files")
    ap.add_argument("--canonical", action="store_true", help="Include canonical_url pointing to Medium")
    ap.add_argument("--download-images", action="store_true", help="Download images into assets/images/posts/")
    args = ap.parse_args()

    src_dir = Path(args.export_posts_dir).resolve()
    if not src_dir.is_dir():
        print(f"Directory not found: {src_dir}", file=sys.stderr)
        return 1

    repo_root = Path(__file__).resolve().parent.parent
    posts_out = repo_root / "_posts"
    posts_out.mkdir(parents=True, exist_ok=True)

    html_files = sorted(src_dir.glob("*.html"))
    converted = 0
    for f in html_files:
        if f.name.startswith("draft_") and not args.include_drafts:
            continue
        out = convert_file(f, posts_out, repo_root, args.canonical, args.download_images)
        print(f"Converted: {f.name} -> {out.relative_to(repo_root)}")
        converted += 1

    print(f"Done. Converted {converted} post(s).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
