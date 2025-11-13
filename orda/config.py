"""Configuration and filesystem layout for the ORDA launcher foundation."""
from __future__ import annotations

from pathlib import Path
from typing import Final

PROJECT_ROOT: Final[Path] = Path(__file__).resolve().parent.parent
APP_HOME: Final[Path] = PROJECT_ROOT / "data"
STATE_DIR: Final[Path] = APP_HOME / "state"
INSTANCES_DIR: Final[Path] = APP_HOME / "instances"
LOADERS_DIR: Final[Path] = APP_HOME / "loaders"
MANIFEST_CACHE_DIR: Final[Path] = APP_HOME / "manifests"
RESOURCES_DIR: Final[Path] = PROJECT_ROOT / "resources"
BASE_VERSIONS_FILE: Final[Path] = RESOURCES_DIR / "base_versions.json"
LOADER_MANIFESTS_FILE: Final[Path] = RESOURCES_DIR / "loader_manifests.json"
INSTANCES_STATE_FILE: Final[Path] = STATE_DIR / "instances.json"


def ensure_directories() -> None:
    """Ensure that required directories exist."""
    for path in (
        APP_HOME,
        STATE_DIR,
        INSTANCES_DIR,
        LOADERS_DIR,
        MANIFEST_CACHE_DIR,
    ):
        path.mkdir(parents=True, exist_ok=True)


def ensure_state_files() -> None:
    """Create default state files when they are missing."""
    ensure_directories()
    if not INSTANCES_STATE_FILE.exists():
        INSTANCES_STATE_FILE.write_text("[]", encoding="utf-8")

