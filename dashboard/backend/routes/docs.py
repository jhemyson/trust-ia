"""Public documentation endpoint — serves markdown docs from docs/ folder."""

import re
from pathlib import Path

from flask import Blueprint, Response, jsonify, request, send_from_directory, abort

from routes._helpers import WORKSPACE

bp = Blueprint("docs", __name__)

DOCS_DIR = WORKSPACE / "docs"
IMGS_DIR = DOCS_DIR / "imgs"

# Supported localized doc folders (mirror of docs/ with translated files)
_SUPPORTED_LANGS = {"pt-BR"}


def _lang_from_request() -> str | None:
    """Return validated lang query param, or None for default (EN)."""
    lang = (request.args.get("lang") or "").strip()
    return lang if lang in _SUPPORTED_LANGS else None


def _docs_root(lang: str | None) -> Path:
    """Return the docs root dir for a given language (falls back to EN root)."""
    if lang:
        localized = DOCS_DIR / lang
        if localized.is_dir():
            return localized
    return DOCS_DIR


def _localized_file(filepath: str, lang: str | None) -> Path | None:
    """Return localized version of a file if it exists, else None."""
    if not lang:
        return None
    candidate = (DOCS_DIR / lang / filepath).resolve()
    try:
        root = (DOCS_DIR / lang).resolve()
        if not str(candidate).startswith(str(root)):
            return None
    except Exception:
        return None
    if candidate.is_file() and candidate.suffix == ".md":
        return candidate
    return None

# Ordering for top-level files in "Getting Started"
_TOP_LEVEL_ORDER = ["introduction.md", "getting-started.md", "architecture.md"]


def _title_from_md(path: Path) -> str:
    """Extract first H1 from a markdown file, or derive from filename."""
    try:
        text = path.read_text(encoding="utf-8", errors="replace")
        for line in text.splitlines():
            m = re.match(r"^#\s+(.+)", line)
            if m:
                return m.group(1).strip()
    except Exception:
        pass
    # Fallback: derive from filename
    return path.stem.replace("-", " ").replace("_", " ").title()


def _content_preview(path: Path, length: int = 200) -> str:
    """Return first `length` chars of a markdown file, stripped of headers and formatting."""
    try:
        text = path.read_text(encoding="utf-8", errors="replace")
    except Exception:
        return ""
    # Remove markdown headers
    text = re.sub(r"^#{1,6}\s+.*$", "", text, flags=re.MULTILINE)
    # Remove markdown formatting: bold, italic, code, links, images
    text = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", text)
    text = re.sub(r"\[[^\]]*\]\([^)]*\)", "", text)
    text = re.sub(r"[*_`~]+", "", text)
    # Remove horizontal rules
    text = re.sub(r"^---+\s*$", "", text, flags=re.MULTILINE)
    # Collapse whitespace
    text = re.sub(r"\s+", " ", text).strip()
    return text[:length]


def _slug(name: str) -> str:
    return name.replace(" ", "-").lower()


def _localized_or_default(rel_path: str, lang: str | None) -> Path | None:
    """Return localized file if present, else the EN fallback file (or None)."""
    if lang:
        loc = _localized_file(rel_path, lang)
        if loc is not None:
            return loc
    fallback = (DOCS_DIR / rel_path).resolve()
    try:
        if not str(fallback).startswith(str(DOCS_DIR.resolve())):
            return None
    except Exception:
        return None
    if fallback.is_file() and fallback.suffix == ".md":
        return fallback
    return None


def _build_tree(lang: str | None = None) -> list[dict]:
    """Scan docs/ and build a section tree.

    When `lang` is provided and the localized folder exists, walk ONLY that
    folder — files without a translation are not listed (no EN fallback).
    """
    if not DOCS_DIR.is_dir():
        return []

    # Exclude localized subfolders from the EN tree walk
    def _is_lang_dir(p: Path) -> bool:
        return p.is_dir() and p.name in _SUPPORTED_LANGS

    sections: list[dict] = []

    # Walk root: localized dir if available, otherwise EN
    walk_root = DOCS_DIR
    if lang:
        localized = DOCS_DIR / lang
        if localized.is_dir():
            walk_root = localized

    def _resolved(rel: str) -> Path:
        """Return the file from the current walk root."""
        return walk_root / rel

    # 1) Top-level .md files → "Getting Started" section
    top_files = [f for f in walk_root.iterdir() if f.is_file() and f.suffix == ".md"]
    # Sort by predefined order, then alphabetically
    order_map = {name: i for i, name in enumerate(_TOP_LEVEL_ORDER)}
    top_files.sort(key=lambda f: (order_map.get(f.name, 999), f.name))

    if top_files:
        children = []
        for f in top_files:
            src = _resolved(f.name)
            title = _title_from_md(src)
            children.append({
                "title": title,
                "slug": f.stem,
                "path": f.name,
                "content_preview": _content_preview(src),
            })
        sections.append({
            "title": "Getting Started",
            "slug": "getting-started",
            "children": children,
        })

    # 2) Subdirectories → one section each, in logical order
    _SECTION_ORDER = ["guides", "dashboard", "agents", "skills", "routines", "integrations", "real-world", "reference"]
    subdirs = [
        d for d in walk_root.iterdir()
        if d.is_dir() and d.name != "imgs" and d.name != "root" and not _is_lang_dir(d)
    ]
    order_map_dirs = {name: i for i, name in enumerate(_SECTION_ORDER)}
    subdirs.sort(key=lambda d: (order_map_dirs.get(d.name, 999), d.name))
    for subdir in subdirs:
        md_files = sorted(subdir.rglob("*.md"), key=lambda f: f.name)
        if not md_files:
            continue
        children = []
        for f in md_files:
            rel = f.relative_to(walk_root)
            src = _resolved(str(rel))
            title = _title_from_md(src)
            children.append({
                "title": title,
                "slug": str(rel.with_suffix("")),
                "path": str(rel),
                "content_preview": _content_preview(src),
            })
        _SECTION_TITLES = {
            "guides": "Guides",
            "dashboard": "Dashboard",
            "agents": "Agents",
            "skills": "Skills",
            "routines": "Routines",
            "integrations": "Integrations",
            "real-world": "Real World",
            "reference": "Reference",
        }
        sections.append({
            "title": _SECTION_TITLES.get(subdir.name, subdir.name.replace("-", " ").title()),
            "slug": subdir.name,
            "children": children,
        })

    # 3) Root-level project files → "Project" section
    _ROOT_FILES = ["CHANGELOG.md", "ROADMAP.md", "CONTRIBUTING.md"]
    root_children = []
    for name in _ROOT_FILES:
        f = WORKSPACE / name
        if f.is_file():
            # Localized override: docs/{lang}/root/{name}
            src = f
            if lang:
                loc_root = DOCS_DIR / lang / "root" / name
                if loc_root.is_file():
                    src = loc_root
            title = _title_from_md(src)
            root_children.append({
                "title": title,
                "slug": f"root/{f.stem.lower()}",
                "path": f"root/{f.name}",
                "content_preview": _content_preview(src),
            })
    if root_children:
        sections.append({
            "title": "Project",
            "slug": "project",
            "children": root_children,
        })

    return sections


@bp.route("/api/docs")
def doc_tree():
    """Return the documentation tree structure."""
    return jsonify({"sections": _build_tree(_lang_from_request())})


@bp.route("/api/docs/imgs/<path:filename>")
def doc_image(filename: str):
    """Serve images from docs/imgs/."""
    if not IMGS_DIR.is_dir():
        abort(404)
    # Security: prevent path traversal
    safe = Path(filename).name
    img_path = IMGS_DIR / safe
    if not img_path.is_file():
        abort(404)
    return send_from_directory(str(IMGS_DIR), safe)


@bp.route("/api/docs/llms-full.txt")
def llms_full():
    """Serve pre-generated llms-full.txt for LLM consumption."""
    txt_path = DOCS_DIR / "llms-full.txt"
    if txt_path.is_file():
        return send_from_directory(str(DOCS_DIR), "llms-full.txt", mimetype="text/plain; charset=utf-8")
    return Response("File not found. Run: make docs-build", status=404, mimetype="text/plain")


@bp.route("/api/docs/<path:filepath>")
def doc_content(filepath: str):
    """Return raw markdown content of a doc file."""
    lang = _lang_from_request()

    # Support root/ prefix for project-level files (CHANGELOG, ROADMAP, etc.)
    _ALLOWED_ROOT = {"CHANGELOG.md", "ROADMAP.md", "CONTRIBUTING.md"}
    if filepath.startswith("root/"):
        filename = filepath[5:]  # strip "root/"
        if filename not in _ALLOWED_ROOT:
            abort(403)
        # Prefer localized docs/{lang}/root/{filename}
        target: Path | None = None
        if lang:
            loc = (DOCS_DIR / lang / "root" / filename).resolve()
            try:
                root = (DOCS_DIR / lang / "root").resolve()
                if str(loc).startswith(str(root)) and loc.is_file():
                    target = loc
            except Exception:
                target = None
        if target is None:
            target = (WORKSPACE / filename).resolve()
            if not target.is_file():
                abort(404)
        content = target.read_text(encoding="utf-8", errors="replace")
        return content, 200, {"Content-Type": "text/plain; charset=utf-8"}

    # Prefer localized file, then EN fallback
    target = None
    if lang:
        target = _localized_file(filepath, lang)
    if target is None:
        # Security: resolve and ensure it stays within docs/
        target = (DOCS_DIR / filepath).resolve()
        if not str(target).startswith(str(DOCS_DIR.resolve())):
            abort(403)
        if not target.is_file() or target.suffix != ".md":
            abort(404)

    content = target.read_text(encoding="utf-8", errors="replace")

    # Rewrite image paths: ../imgs/X → /api/docs/imgs/X and imgs/X → /api/docs/imgs/X
    content = re.sub(r"!\[([^\]]*)\]\(\.\./imgs/([^)]+)\)", r"![\1](/api/docs/imgs/\2)", content)
    content = re.sub(r"!\[([^\]]*)\]\(imgs/([^)]+)\)", r"![\1](/api/docs/imgs/\2)", content)

    return content, 200, {"Content-Type": "text/plain; charset=utf-8"}
