"""Mod folder utilities for the ORDA launcher foundation."""
from __future__ import annotations

import platform
import subprocess
import time
from pathlib import Path
from typing import Iterable, List, Set

from .utils import ensure_dir


MOD_FILE_SUFFIXES = {".jar", ".zip"}


def scan_mods(mods_path: Path) -> List[str]:
    """Return a sorted list of mod files present within the mods directory."""
    ensure_dir(mods_path)
    mods: List[str] = []
    for child in mods_path.iterdir():
        if child.is_file() and child.suffix.lower() in MOD_FILE_SUFFIXES:
            mods.append(child.name)
    return sorted(mods)


def open_mod_folder(mods_path: Path) -> bool:
    """Open the mods folder in the system file browser."""
    ensure_dir(mods_path)
    system = platform.system()
    command: List[str]
    if system == "Darwin":
        command = ["open", str(mods_path)]
    elif system == "Windows":
        command = ["explorer", str(mods_path)]
    else:
        command = ["xdg-open", str(mods_path)]
    try:
        subprocess.run(command, check=False)
        return True
    except FileNotFoundError:
        return False


def watch_for_new_mods(mods_path: Path, duration: float = 15.0, poll_interval: float = 1.0) -> List[str]:
    """Poll the mods directory for new files, simulating drag-and-drop detection."""
    ensure_dir(mods_path)
    initial = set(_iter_mod_files(mods_path))
    end_time = time.time() + duration
    while time.time() < end_time:
        time.sleep(poll_interval)
        current = set(_iter_mod_files(mods_path))
        new = current.difference(initial)
        if new:
            return sorted(new)
    return []


def _iter_mod_files(mods_path: Path) -> Iterable[str]:
    for child in mods_path.iterdir():
        if child.is_file() and child.suffix.lower() in MOD_FILE_SUFFIXES:
            yield child.name

