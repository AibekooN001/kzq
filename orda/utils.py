"""Utility helpers for the ORDA launcher foundation."""
from __future__ import annotations

import re
from pathlib import Path
from typing import Iterable


_SLUG_INVALID_RE = re.compile(r"[^a-z0-9-]+")


def slugify(value: str, fallback: str = "instance") -> str:
    """Create a filesystem-safe slug from a string."""
    value = value.strip().lower().replace(" ", "-")
    value = _SLUG_INVALID_RE.sub("", value)
    value = re.sub(r"-+", "-", value)
    value = value.strip("-")
    return value or fallback


def unique_slug(base: str, existing: Iterable[str]) -> str:
    """Ensure slug is unique by suffixing if necessary."""
    slug = slugify(base)
    if slug not in existing:
        return slug
    index = 2
    while f"{slug}-{index}" in existing:
        index += 1
    return f"{slug}-{index}"


def human_join(items: Iterable[str]) -> str:
    values = list(items)
    if not values:
        return ""
    if len(values) == 1:
        return values[0]
    return ", ".join(values[:-1]) + f" and {values[-1]}"


def ensure_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)

