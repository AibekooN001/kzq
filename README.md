# ORDA Mod Support Foundation

This repository establishes the groundwork for mod loader support inside the ORDA launcher. It focuses on cleanly modelling vanilla and modded Minecraft versions, preparing loader installers, and exposing a simple command line interface that can be evolved into the full desktop UI.

## Highlights

- **Version metadata with mod loaders** – Base versions can now carry enriched metadata that references Fabric, Forge, or Quilt loaders as well as fully custom manifests.
- **Instance creation flow** – Users can create modded instances by picking a base version and loader, either via CLI flags or guided prompts.
- **Loader installer pipeline** – Installer jars (and related resources) are downloaded into a structured cache, ready to be invoked by the launcher when starting a modded instance.
- **Mod folder management** – The CLI exposes utilities to open the `/mods` folder, watch for new drops, and keep a cached inventory of installed mods.
- **Extensible architecture** – Components are split into logical modules so that deeper automation (auto-downloading mods, richer manifests, etc.) can be added without rewriting the foundation.

## Project Structure

```
resources/
  base_versions.json       # Sample catalogue of vanilla releases and starter Fabric builds
  loader_manifests.json    # Built-in installer metadata for Fabric/Forge/Quilt
orda/
  cli.py                   # Command line interface entry point
  config.py                # Directory layout and configuration helpers
  installers.py            # Loader installer retrieval and verification
  instances.py             # High-level instance lifecycle management
  mods.py                  # Mod folder utilities (open/watch/list)
  models.py                # Dataclasses for versions, loaders, and instances
  storage.py               # JSON persistence for stateful data
  utils.py                 # Helper utilities (slug generation, formatting)
```

Persistent state (player-created instances, cached installers) lives under `data/`.

## Getting Started

1. **Inspect available base versions**
   ```bash
   python -m orda.cli versions list
   ```

2. **Create a modded instance**
   ```bash
   python -m orda.cli instances create --name "My Fabric Pack" --base-version 1.20.1 \
       --loader fabric --loader-version 0.15.1
   ```
   The CLI will fetch the Fabric installer metadata, ensure a `/mods` directory exists, and persist the instance configuration to `data/state/instances.json`.

3. **Open the mods folder and list contents**
   ```bash
   python -m orda.cli mods open my-fabric-pack
   python -m orda.cli mods show my-fabric-pack
   ```

4. **Watch for drag-and-drop additions**
   ```bash
   python -m orda.cli mods watch my-fabric-pack --duration 30
   ```
   The watcher polls the mods directory to detect files that appear while the command is running.

## Custom Manifests

- **Loader manifests**: pass `--loader-manifest /path/to/manifest.json` during instance creation. The manifest is parsed and cached alongside the instance, enabling bespoke loader installers or mirrors.
- **Version manifests**: pass `--custom-version-manifest /path/to/version.json` to copy a bespoke version manifest into the instance directory (`data/instances/<id>/version.json`).

### Offline placeholders

The default manifests reference lightweight placeholder JARs stored under `resources/loader_placeholders/`. They are copied into `data/loaders/<loader>/<version>/` when an instance is created so that the pipeline can be exercised without network access. Swap the `installer_url` entries for upstream URLs (Fabric, Forge, Quilt) when shipping a production build.

## Roadmap & Limitations

- The current UI is CLI-based; the logic is intentionally decoupled so a desktop front-end (Electron, Tauri, etc.) can call into the same managers.
- Loader installers are downloaded eagerly but not yet executed automatically. Hooking the installer launch into the play pipeline is a next step.
- Mod metadata is limited to filename discovery. Future work can parse `fabric.mod.json`, `mods.toml`, etc., to surface richer details and enable in-launcher enable/disable toggles.
- There is no bundled authentication or profile management yet. The focus here is on filesystem layout and downloader correctness.

## Future Enhancements

1. Automated mod repository integration (Modrinth, CurseForge) with dependency resolution.
2. Headless validation for loader installer downloads (including retry/back-off strategies).
3. Embedded diff/merge tools for maintaining patched manifests per instance.
4. Rich mod management UI featuring per-mod metadata, enable toggles, conflict detection, and update notifications.

---

This foundation ensures that optional modded version support can grow without reworking the launcher core – instances already track loader metadata, installers are cached predictably, and the mod directory UX has clear extension seams for deeper automation.
