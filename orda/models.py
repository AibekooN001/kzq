"""Core data models for the ORDA launcher foundation."""
from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from typing import Any, Dict, List, Optional


class LoaderType(str, Enum):
    """Supported mod loader families."""

    VANILLA = "vanilla"
    FABRIC = "fabric"
    FORGE = "forge"
    QUILT = "quilt"


@dataclass(slots=True)
class LoaderManifest:
    """Manifest describing how to retrieve and verify a loader installer."""

    installer_url: str
    installer_sha256: Optional[str] = None
    installer_filename: str = "installer.jar"
    additional_files: Dict[str, str] = field(default_factory=dict)
    profile_json: Optional[Dict[str, Any]] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "installer_url": self.installer_url,
            "installer_sha256": self.installer_sha256,
            "installer_filename": self.installer_filename,
            "additional_files": self.additional_files,
            "profile_json": self.profile_json,
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "LoaderManifest":
        return cls(
            installer_url=data["installer_url"],
            installer_sha256=data.get("installer_sha256"),
            installer_filename=data.get("installer_filename", "installer.jar"),
            additional_files=data.get("additional_files", {}),
            profile_json=data.get("profile_json"),
        )


@dataclass(slots=True)
class ModLoaderMetadata:
    """Metadata describing the selected mod loader for a version or instance."""

    loader: LoaderType
    version: str
    manifest: Optional[LoaderManifest] = None
    custom_manifest_path: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "loader": self.loader.value,
            "version": self.version,
            "manifest": self.manifest.to_dict() if self.manifest else None,
            "custom_manifest_path": self.custom_manifest_path,
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "ModLoaderMetadata":
        manifest_data = data.get("manifest")
        manifest = LoaderManifest.from_dict(manifest_data) if manifest_data else None
        loader_value = data["loader"] if isinstance(data["loader"], str) else data["loader"].value
        return cls(
            loader=LoaderType(loader_value),
            version=data["version"],
            manifest=manifest,
            custom_manifest_path=data.get("custom_manifest_path"),
        )

    @property
    def is_custom(self) -> bool:
        return self.custom_manifest_path is not None


@dataclass(slots=True)
class Version:
    """Represents a Minecraft base version with optional mod loader metadata."""

    identifier: str
    name: str
    type: str
    release_time: Optional[str] = None
    inherits_from: Optional[str] = None
    manifest_url: Optional[str] = None
    mod_loader: Optional[ModLoaderMetadata] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "identifier": self.identifier,
            "name": self.name,
            "type": self.type,
            "release_time": self.release_time,
            "inherits_from": self.inherits_from,
            "manifest_url": self.manifest_url,
            "mod_loader": self.mod_loader.to_dict() if self.mod_loader else None,
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Version":
        loader = data.get("mod_loader")
        return cls(
            identifier=data["identifier"],
            name=data.get("name", data["identifier"]),
            type=data.get("type", "release"),
            release_time=data.get("release_time"),
            inherits_from=data.get("inherits_from"),
            manifest_url=data.get("manifest_url"),
            mod_loader=ModLoaderMetadata.from_dict(loader) if loader else None,
        )

    @property
    def is_modded(self) -> bool:
        return self.mod_loader is not None and self.mod_loader.loader != LoaderType.VANILLA


@dataclass(slots=True)
class Instance:
    """Represents a concrete game instance managed by the launcher."""

    instance_id: str
    name: str
    base_version: str
    loader: Optional[ModLoaderMetadata]
    root_path: str
    mods_path: str
    created_at: str
    manifest_path: Optional[str] = None
    known_mods: List[str] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "instance_id": self.instance_id,
            "name": self.name,
            "base_version": self.base_version,
            "loader": self.loader.to_dict() if self.loader else None,
            "root_path": self.root_path,
            "mods_path": self.mods_path,
            "created_at": self.created_at,
            "manifest_path": self.manifest_path,
            "known_mods": self.known_mods,
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Instance":
        loader_data = data.get("loader")
        loader = ModLoaderMetadata.from_dict(loader_data) if loader_data else None
        return cls(
            instance_id=data["instance_id"],
            name=data.get("name", data["instance_id"]),
            base_version=data["base_version"],
            loader=loader,
            root_path=data["root_path"],
            mods_path=data["mods_path"],
            created_at=data["created_at"],
            manifest_path=data.get("manifest_path"),
            known_mods=list(data.get("known_mods", [])),
        )

    @property
    def mods_directory(self) -> Path:
        return Path(self.mods_path)

    @property
    def is_modded(self) -> bool:
        return self.loader is not None and self.loader.loader != LoaderType.VANILLA

