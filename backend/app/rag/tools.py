from __future__ import annotations

import importlib.util
import re
import sys
from pathlib import Path
from typing import Any

from app.config.settings import get_settings

TOOL_FOLDER = Path(r"D:\aiagent\tools")


def _load_web_tools() -> tuple[Any | None, Any | None]:
    web_tools_path = TOOL_FOLDER / "web_tools.py"
    if not web_tools_path.exists():
        return None, None
    try:
        aiagent_root = str(TOOL_FOLDER.parent)
        if aiagent_root not in sys.path:
            sys.path.insert(0, aiagent_root)
        spec = importlib.util.spec_from_file_location("retriveos_external_web_tools", web_tools_path)
        if spec is None or spec.loader is None:
            return None, None
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return getattr(module, "web_search", None), getattr(module, "web_fetch", None)
    except Exception:
        return None, None


def needs_external_evidence(query: str) -> bool:
    text = query.lower()
    indicators = (
        "today", "yesterday", "tomorrow", "current", "latest", "recent",
        "now", "news", "this week", "this month", "2025", "2026",
        "price", "stock", "weather", "live", "search web", "online",
        "website", "source", "article", "update", "who won", "release",
    )
    return any(token in text for token in indicators)


def execute_web_search(query: str, max_results: int = 5) -> dict[str, Any]:
    web_search, _ = _load_web_tools()
    if web_search is None:
        return {"success": False, "error": "Web search tool could not be loaded.", "results": []}
    try:
        return web_search(query=query, max_results=max_results)
    except Exception as exc:
        return {"success": False, "error": f"Web search failed: {exc}", "results": []}


def execute_web_fetch(url: str) -> dict[str, Any]:
    _, web_fetch = _load_web_tools()
    if web_fetch is None:
        return {"success": False, "error": "Web fetch tool could not be loaded."}
    try:
        return web_fetch(url=url)
    except Exception as exc:
        return {"success": False, "error": f"Web fetch failed: {exc}"}


def format_web_context(search: dict[str, Any]) -> tuple[str, list[dict[str, Any]]]:
    if not search.get("success"):
        return "", []
    blocks: list[str] = []
    citations: list[dict[str, Any]] = []
    for index, result in enumerate(search.get("results", [])[:5], start=1):
        url = result.get("url")
        title = result.get("title") or url
        snippet = result.get("snippet") or ""
        blocks.append(f"[Web Source {index}: {title} | {url}]\n{snippet}")
        citations.append({
            "index": index,
            "source_type": "web",
            "title": title,
            "url": url,
            "excerpt": snippet,
            "score": None,
        })
    return "\n\n".join(blocks), citations
