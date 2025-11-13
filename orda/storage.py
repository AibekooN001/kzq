"""Persistence helpers for ORDA launcher state."""
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, Iterator, List, Optional

from . import config
from .models import Instance, Version


class VersionRegistry:
    """Loads and exposes version metadata, including mod loader options."""

    def __init__(self, manifest_path: Path | None = None) -> None:
        self._manifest_path = manifest_path or config.BASE_VERSIONS_FILE
        self._versions: Dict[str, Version] = {}
        self._load()

    def _load(self) -> None:
        if not self._manifest_path.exists():
            self._versions = {}
            return
        raw = json.loads(self._manifest_path.read_text(encoding="utf-8"))
        versions: Dict[str, Version] = {}
        for entry in raw:
            version = Version.from_dict(entry)
            versions[version.identifier] = version
        self._versions = versions

    def __iter__(self) -> Iterator[Version]:
        return iter(sorted(self._versions.values(), key=lambda item: item.identifier, reverse=True))

    def get(self, identifier: str) -> Optional[Version]:
        return self._versions.get(identifier)

    def register(self, version: Version) -> None:
        self._versions[version.identifier] = version

    def to_list(self) -> List[Version]:
        return list(self.__iter__())


class InstanceRepository:
    """JSON-backed persistence for launcher instances."""

    def __init__(self, state_path: Path | None = None) -> None:
        config.ensure_state_files()
        self._state_path = state_path or config.INSTANCES_STATE_FILE

    def _load_raw(self) -> List[dict]:
        if not self._state_path.exists():
            return []
        raw_text = self._state_path.read_text(encoding="utf-8")
        if not raw_text.strip():
            return []
        data = json.loads(raw_text)
        if not isinstance(data, list):
            raise ValueError("Instances state file is corrupted: expected a list")
        return data

    def _save_raw(self, payload: List[dict]) -> None:
        self._state_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    def list(self) -> List[Instance]:
        return [Instance.from_dict(entry) for entry in self._load_raw()]

    def get(self, instance_id: str) -> Optional[Instance]:
        for instance in self.list():
            if instance.instance_id == instance_id:
                return instance
        return None

    def save(self, instances: List[Instance]) -> None:
        payload = [instance.to_dict() for instance in instances]
        self._save_raw(payload)

    def upsert(self, instance: Instance) -> None:
        instances = self.list()
        for index, existing in enumerate(instances):
            if existing.instance_id == instance.instance_id:
                instances[index] = instance
                break
        else:
            instances.append(instance)
        self.save(instances)

    def delete(self, instance_id: str) -> None:
        instances = [instance for instance in self.list() if instance.instance_id != instance_id]
        self.save(instances)


@dataclass(slots=True)
class InstancePaths:
    """Filesystem paths for a particular instance."""

    root: Path
    mods: Path
    version_manifest: Path


def build_instance_paths(instance_id: str) -> InstancePaths:
    """Construct the filesystem layout for a new instance."""
    root = config.INSTANCES_DIR / instance_id
    mods = root / "mods"
    manifest = root / "version.json"
    return InstancePaths(root=root, mods=mods, version_manifest=manifest)

