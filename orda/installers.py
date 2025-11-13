"""Loader installer management for the ORDA launcher foundation."""
from __future__ import annotations

import hashlib
import json
import shutil
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, Optional

from urllib.parse import urlparse

from . import config
from .models import LoaderManifest, LoaderType, ModLoaderMetadata


class LoaderManifestStore:
    """Central store for known loader manifests."""

    def __init__(self, manifest_path: Path | None = None) -> None:
        self._manifest_path = manifest_path or config.LOADER_MANIFESTS_FILE
        self._cache: Dict[str, Dict[str, LoaderManifest]] = {}
        self._load()

    def _load(self) -> None:
        if not self._manifest_path.exists():
            self._cache = {}
            return
        raw = json.loads(self._manifest_path.read_text(encoding="utf-8"))
        cache: Dict[str, Dict[str, LoaderManifest]] = {}
        for loader_name, versions in raw.items():
            loader_bucket: Dict[str, LoaderManifest] = {}
            for version, manifest in versions.items():
                loader_bucket[version] = LoaderManifest.from_dict(manifest)
            cache[loader_name] = loader_bucket
        self._cache = cache

    def get(self, loader: LoaderType, version: str) -> Optional[LoaderManifest]:
        return self._cache.get(loader.value, {}).get(version)


@dataclass(slots=True)
class LoaderInstallerResult:
    installer_path: Path
    metadata: ModLoaderMetadata
    installed_files: Dict[str, Path]


class LoaderInstallerManager:
    """Handles retrieving loader installers and preparing instance directories."""

    def __init__(self, store: LoaderManifestStore | None = None) -> None:
        config.ensure_directories()
        self._store = store or LoaderManifestStore()

    def ensure_installer(self, metadata: ModLoaderMetadata) -> LoaderInstallerResult:
        manifest = self._resolve_manifest(metadata)
        if manifest is None:
            raise ValueError(
                f"No loader manifest available for {metadata.loader.value} {metadata.version}."
            )

        target_dir = config.LOADERS_DIR / metadata.loader.value / metadata.version
        target_dir.mkdir(parents=True, exist_ok=True)

        installer_path = target_dir / manifest.installer_filename
        self._download_if_missing(installer_path, manifest.installer_url, manifest.installer_sha256)

        installed_files: Dict[str, Path] = {manifest.installer_filename: installer_path}
        for relative_name, url in manifest.additional_files.items():
            destination = target_dir / relative_name
            checksum = None
            if isinstance(url, dict):
                checksum = url.get("sha256")
                file_url = url["url"]
            else:
                file_url = url
            self._download_if_missing(destination, file_url, checksum)
            installed_files[relative_name] = destination

        if manifest.profile_json:
            profile_path = target_dir / "profile.json"
            profile_path.write_text(json.dumps(manifest.profile_json, indent=2), encoding="utf-8")
            installed_files["profile.json"] = profile_path

        return LoaderInstallerResult(installer_path=installer_path, metadata=metadata, installed_files=installed_files)

    def _resolve_manifest(self, metadata: ModLoaderMetadata) -> Optional[LoaderManifest]:
        if metadata.manifest:
            return metadata.manifest
        if metadata.custom_manifest_path:
            manifest_path = Path(metadata.custom_manifest_path)
            if not manifest_path.exists():
                raise FileNotFoundError(f"Custom manifest not found: {manifest_path}")
            data = json.loads(manifest_path.read_text(encoding="utf-8"))
            return LoaderManifest.from_dict(data)
        return self._store.get(metadata.loader, metadata.version)

    def _download_if_missing(self, destination: Path, url: str, sha256: str | None) -> None:
        if destination.exists():
            if sha256 and not self._matches_checksum(destination, sha256):
                destination.unlink()
            else:
                return

        destination.parent.mkdir(parents=True, exist_ok=True)

        parsed = urlparse(url)

        if parsed.scheme == "local":
            relative = f"{parsed.netloc}{parsed.path}".lstrip("/")
            source_path = (config.RESOURCES_DIR / relative).resolve()
            if not source_path.exists():
                raise RuntimeError(f"Local loader asset not found: {source_path}")
            shutil.copy2(source_path, destination)
            return

        if parsed.scheme == "file":
            source_path = Path(urllib.request.url2pathname(parsed.path))
            if parsed.netloc:
                source_path = Path(f"//{parsed.netloc}{source_path}")
            if not source_path.is_absolute():
                source_path = (config.RESOURCES_DIR / source_path).resolve()
            if not source_path.exists():
                raise RuntimeError(f"File URL asset not found: {source_path}")
            shutil.copy2(source_path, destination)
            return

        if parsed.scheme in {"", None}:
            source_path = (config.RESOURCES_DIR / parsed.path.lstrip("/")).resolve()
            if not source_path.exists():
                raise RuntimeError(f"Relative loader asset not found: {source_path}")
            shutil.copy2(source_path, destination)
            return

        if parsed.scheme not in {"http", "https"}:
            raise RuntimeError(f"Unsupported loader asset scheme '{parsed.scheme}' in URL: {url}")

        try:
            with urllib.request.urlopen(url) as response:  # noqa: S310 - controlled URL input
                destination.write_bytes(response.read())
        except Exception as exc:  # pragma: no cover - connectivity errors
            raise RuntimeError(f"Failed to download loader installer from {url}: {exc}") from exc
        if sha256 and not self._matches_checksum(destination, sha256):
            destination.unlink(missing_ok=True)
            raise RuntimeError(
                f"Checksum verification failed for {destination.name}. Expected {sha256}."
            )

    @staticmethod
    def _matches_checksum(path: Path, expected: str) -> bool:
        file_hash = hashlib.sha256()
        file_hash.update(path.read_bytes())
        return file_hash.hexdigest().lower() == expected.lower()

