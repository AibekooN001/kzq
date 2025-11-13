# Mod Support Foundation

This document explains the architectural decisions behind the first iteration of mod loader support for the ORDA launcher.

## Objectives

1. Track mod loader metadata alongside vanilla version descriptors.
2. Provide an opinionated instance creation workflow that supports Fabric, Forge, Quilt, or custom loaders.
3. Lay down filesystem contracts for instance state, cached installers, and mod folders.
4. Expose simple UX touchpoints (via CLI) that future graphical flows can leverage.

## Data Model Extensions

- **`Version`** now stores optional `ModLoaderMetadata`. A version may either represent a vanilla build or a modded flavour (e.g., `1.20.1-fabric`).
- **`ModLoaderMetadata`** records loader type, loader version, embedded manifests, and pointers to external manifest files so mirrors or bespoke builds can be referenced.
- **`Instance`** captures loader metadata, a persisted mod inventory, and filesystem paths. Instances are serialized to `data/state/instances.json`.

The models are plain dataclasses with JSON-friendly `to_dict`/`from_dict` helpers, allowing other app layers (desktop UI, services) to consume the same schema.

## Filesystem Layout

```
data/
  instances/<instance-id>/
    mods/                   # Drop-in directory for user mods
    version.json            # Optional copied version manifest
  loaders/<loader>/<version>/
    <installer>.jar         # Cached installer retrieved from manifest URLs
  state/instances.json      # Persisted instance definitions
  manifests/                # Reserved for future manifest caching
```

The layout is produced via `orda.config.ensure_directories()` and `orda.storage.build_instance_paths()`. Loader installers are cached by loader family + version so they can be reused across instances.

## Install Pipeline

- `InstanceManager.create_instance(...)` orchestrates instance creation.
  - It validates the base version, derives a slug/id, creates folders, and copies optional custom manifests.
  - When a loader is specified, `LoaderInstallerManager.ensure_installer(...)` resolves manifests (built-in, embedded, or custom), downloads installers, and persists them to `data/loaders/...`.
  - The initial mod inventory is recorded, enabling later diffing/watching.

> **Offline placeholders** — Bundled manifests reference `local://` URLs that copy lightweight placeholder JARs from `resources/loader_placeholders/` into the cache. Replace these with upstream Fabric/Forge/Quilt URLs (and checksums) when wiring the launcher to production services.

## Mod Directory UX

- `mods open` launches the platform file explorer using `open`, `explorer`, or `xdg-open`.
- `mods show` enumerates `.jar`/`.zip` entries and prints them.
- `mods watch` polls for new files; this is a terminal-friendly stand-in for drag-and-drop listeners that the desktop UI can later upgrade to native filesystem watcher APIs.
- `mods refresh` syncs the persisted inventory with the filesystem, which would allow the UI to keep badge counts and detect manual edits.

## Extensibility Points

- **Custom manifests**: Both loader and version manifests accept external JSON. The installer manager treats these identically to built-ins, so enterprise or offline deployments can point to private mirrors.
- **Additional loader assets**: `LoaderManifest.additional_files` allows bundling extra downloads (libraries, configs) per loader version.
- **Profile generation**: `LoaderManifest.profile_json` seeds profile metadata for future use when launching modded instances.
- **Future UI layers**: The CLI is a proving ground; a GUI can wrap the same `InstanceManager` and `LoaderInstallerManager` classes with minimal glue code.

## Known Limitations & Next Steps

- No attestation that the downloaded installer jars are executed or patched into a runnable configuration yet.
- Mod metadata is filename-only; parsing descriptor files (e.g., `fabric.mod.json`, `mods.toml`) would enable richer displays.
- Installer downloads depend on network access at runtime. Introducing configurable mirrors and resilient retry logic will harden the pipeline.
- Multiple loaders per base version (e.g., Fabric+Quilt combos) are not yet represented. Nested loader metadata support is a future enhancement.

This groundwork unlocks modded instance support across the launcher without forcing a redesign later: storage, manifests, download plumbing, and user interactions all embrace the presence of loader metadata.
