"""High-level instance management logic for the ORDA launcher foundation."""
from __future__ import annotations

import datetime as _dt
import shutil
from pathlib import Path
from typing import Iterable, List, Optional

from .installers import LoaderInstallerManager
from .mods import open_mod_folder, scan_mods, watch_for_new_mods
from .models import Instance, LoaderType, ModLoaderMetadata, Version
from .storage import InstanceRepository, VersionRegistry, build_instance_paths
from .utils import ensure_dir, unique_slug


class InstanceManager:
    """Coordinates version metadata, loader installers, and instance persistence."""

    def __init__(
        self,
        repository: InstanceRepository | None = None,
        versions: VersionRegistry | None = None,
        installers: LoaderInstallerManager | None = None,
    ) -> None:
        self._repository = repository or InstanceRepository()
        self._versions = versions or VersionRegistry()
        self._installers = installers or LoaderInstallerManager()

    # ------------------------------------------------------------------
    # Version metadata
    # ------------------------------------------------------------------
    def available_versions(self) -> List[Version]:
        return self._versions.to_list()

    def get_version(self, identifier: str) -> Optional[Version]:
        return self._versions.get(identifier)

    # ------------------------------------------------------------------
    # Instance lifecycle
    # ------------------------------------------------------------------
    def create_instance(
        self,
        name: str,
        base_version_id: str,
        loader: Optional[ModLoaderMetadata] = None,
        custom_manifest_path: str | None = None,
    ) -> Instance:
        version = self._versions.get(base_version_id)
        if version is None:
            raise ValueError(f"Unknown base version: {base_version_id}")

        current_instances = {instance.instance_id for instance in self._repository.list()}
        instance_id = unique_slug(name, current_instances)
        paths = build_instance_paths(instance_id)

        ensure_dir(paths.root)
        ensure_dir(paths.mods)

        manifest_path = None
        if custom_manifest_path:
            manifest_path = str(paths.version_manifest)
            shutil.copy2(custom_manifest_path, manifest_path)
        elif version.mod_loader and version.mod_loader.custom_manifest_path:
            manifest_path = str(paths.version_manifest)
            shutil.copy2(version.mod_loader.custom_manifest_path, manifest_path)

        if loader and loader.loader != LoaderType.VANILLA:
            self._installers.ensure_installer(loader)

        created_at = _dt.datetime.utcnow().replace(microsecond=0).isoformat() + "Z"
        instance = Instance(
            instance_id=instance_id,
            name=name,
            base_version=base_version_id,
            loader=loader,
            root_path=str(paths.root),
            mods_path=str(paths.mods),
            created_at=created_at,
            manifest_path=manifest_path,
            known_mods=scan_mods(paths.mods),
        )
        self._repository.upsert(instance)
        return instance

    def list_instances(self) -> List[Instance]:
        return self._repository.list()

    def get_instance(self, instance_id: str) -> Optional[Instance]:
        return self._repository.get(instance_id)

    def refresh_mod_inventory(self, instance_id: str) -> List[str]:
        instance = self._require_instance(instance_id)
        mods_path = Path(instance.mods_path)
        mods = scan_mods(mods_path)
        instance.known_mods = mods
        self._repository.upsert(instance)
        return mods

    def watch_for_mod_drops(self, instance_id: str, duration: float = 15.0) -> List[str]:
        instance = self._require_instance(instance_id)
        return watch_for_new_mods(Path(instance.mods_path), duration=duration)

    def open_mods_directory(self, instance_id: str) -> bool:
        instance = self._require_instance(instance_id)
        return open_mod_folder(Path(instance.mods_path))

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------
    def _require_instance(self, instance_id: str) -> Instance:
        instance = self._repository.get(instance_id)
        if instance is None:
            raise ValueError(f"Instance not found: {instance_id}")
        return instance

    def describe_instance(self, instance: Instance) -> str:
        loader_desc = "Vanilla"
        if instance.loader:
            loader_desc = f"{instance.loader.loader.value.capitalize()} {instance.loader.version}"
        mods = ", ".join(instance.known_mods) if instance.known_mods else "0 mods"
        return (
            f"{instance.name} (id={instance.instance_id})\n"
            f"  Base version: {instance.base_version}\n"
            f"  Loader: {loader_desc}\n"
            f"  Mods path: {instance.mods_path}\n"
            f"  Mods: {mods}\n"
        )

