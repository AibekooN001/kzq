"""Command line interface for the ORDA launcher foundation."""
from __future__ import annotations

import argparse
import json
from typing import Iterable, Optional

from .instances import InstanceManager
from .models import LoaderManifest, LoaderType, ModLoaderMetadata
from .mods import scan_mods
from .utils import human_join


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="ORDA launcher utilities")
    subcommands = parser.add_subparsers(dest="command")

    versions_parser = subcommands.add_parser("versions", help="Version catalogue commands")
    versions_sub = versions_parser.add_subparsers(dest="subcommand")
    versions_sub.add_parser("list", help="List available base versions")

    instances_parser = subcommands.add_parser("instances", help="Instance management commands")
    instances_sub = instances_parser.add_subparsers(dest="subcommand")

    instances_sub.add_parser("list", help="List all instances")

    create_parser = instances_sub.add_parser("create", help="Create a new instance")
    create_parser.add_argument("--name", help="Display name for the instance")
    create_parser.add_argument("--base-version", help="Base version identifier")
    create_parser.add_argument(
        "--loader",
        choices=[loader.value for loader in LoaderType if loader != LoaderType.VANILLA],
        help="Mod loader family to apply",
    )
    create_parser.add_argument("--loader-version", help="Specific mod loader version to use")
    create_parser.add_argument(
        "--loader-manifest",
        help="Path to custom loader manifest JSON (overrides bundled manifests)",
    )
    create_parser.add_argument(
        "--custom-version-manifest",
        help="Path to a custom version manifest to copy into the instance",
    )

    show_parser = instances_sub.add_parser("show", help="Show detailed info for an instance")
    show_parser.add_argument("instance_id", help="Instance identifier")

    mods_parser = subcommands.add_parser("mods", help="Mod folder utilities")
    mods_sub = mods_parser.add_subparsers(dest="subcommand")

    mods_show = mods_sub.add_parser("show", help="Display mods for an instance")
    mods_show.add_argument("instance_id", help="Instance identifier")

    mods_open = mods_sub.add_parser("open", help="Open the mods folder in the OS file browser")
    mods_open.add_argument("instance_id", help="Instance identifier")

    mods_watch = mods_sub.add_parser("watch", help="Watch for new mod files (drag-and-drop simulation)")
    mods_watch.add_argument("instance_id", help="Instance identifier")
    mods_watch.add_argument(
        "--duration", type=float, default=15.0, help="Duration in seconds to poll for new mod files"
    )

    mods_refresh = mods_sub.add_parser("refresh", help="Refresh the stored mod inventory")
    mods_refresh.add_argument("instance_id", help="Instance identifier")

    return parser


def main(argv: Optional[Iterable[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(list(argv) if argv is not None else None)
    if not args.command:
        parser.print_help()
        return 1

    manager = InstanceManager()

    if args.command == "versions":
        return _handle_versions(args, manager)
    if args.command == "instances":
        return _handle_instances(args, manager)
    if args.command == "mods":
        return _handle_mods(args, manager)

    parser.print_help()
    return 1


def _handle_versions(args: argparse.Namespace, manager: InstanceManager) -> int:
    if args.subcommand == "list":
        versions = manager.available_versions()
        if not versions:
            print("No versions are registered. Add entries to resources/base_versions.json.")
            return 0
        header = f"Available versions ({len(versions)}):"
        print(header)
        print("-" * len(header))
        for version in versions:
            loader = version.mod_loader.loader.value if version.mod_loader else "vanilla"
            loader_version = (
                f" {version.mod_loader.version}" if version.mod_loader else ""
            )
            print(f"- {version.identifier} [{version.type}] -> {loader}{loader_version}")
        return 0
    print("Unknown versions subcommand")
    return 1


def _handle_instances(args: argparse.Namespace, manager: InstanceManager) -> int:
    if args.subcommand == "list":
        instances = manager.list_instances()
        if not instances:
            print("No instances created yet. Use 'instances create' to add one.")
            return 0
        print(f"Found {len(instances)} instance(s):")
        for instance in instances:
            loader = instance.loader.loader.value if instance.loader else "vanilla"
            loader_version = instance.loader.version if instance.loader else ""
            mods = len(instance.known_mods)
            print(
                f"- {instance.instance_id}: {instance.name} | base={instance.base_version} | "
                f"loader={loader} {loader_version} | mods={mods}"
            )
        return 0

    if args.subcommand == "create":
        instance = _create_instance_interactive(args, manager)
        print("Instance created successfully!")
        print(manager.describe_instance(instance))
        return 0

    if args.subcommand == "show":
        instance = manager.get_instance(args.instance_id)
        if not instance:
            print(f"Instance not found: {args.instance_id}")
            return 1
        print(manager.describe_instance(instance))
        return 0

    print("Unknown instances subcommand")
    return 1


def _create_instance_interactive(args: argparse.Namespace, manager: InstanceManager):
    name = args.name or input("Instance name: ").strip() or "Modded Instance"
    base_version = args.base_version or _prompt_base_version(manager)

    loader_metadata = None
    if args.loader:
        loader_type = LoaderType(args.loader)
        loader_version = args.loader_version or input("Loader version: ").strip()
        manifest = None
        custom_manifest_path = None
        if args.loader_manifest:
            manifest_path = args.loader_manifest
            with open(manifest_path, "r", encoding="utf-8") as handle:
                manifest_data = json.load(handle)
            manifest = LoaderManifest.from_dict(manifest_data)
            custom_manifest_path = manifest_path
        loader_metadata = ModLoaderMetadata(
            loader=loader_type,
            version=loader_version,
            manifest=manifest,
            custom_manifest_path=custom_manifest_path,
        )
    elif _prompt_yes_no("Configure a mod loader?"):
        loader_metadata = _prompt_loader_metadata()

    custom_version_manifest = args.custom_version_manifest
    if not custom_version_manifest and _prompt_yes_no("Provide a custom version manifest?", default=False):
        path = input("Path to version manifest JSON: ").strip()
        custom_version_manifest = path or None

    return manager.create_instance(
        name=name,
        base_version_id=base_version,
        loader=loader_metadata,
        custom_manifest_path=custom_version_manifest,
    )


def _prompt_base_version(manager: InstanceManager) -> str:
    versions = manager.available_versions()
    if not versions:
        raise RuntimeError(
            "No versions registered. Populate resources/base_versions.json before creating instances."
        )
    print("Select a base version:")
    for index, version in enumerate(versions, start=1):
        print(f"  {index}. {version.identifier} [{version.type}]")
    while True:
        choice = input("Enter number: ").strip()
        if choice.isdigit():
            index = int(choice) - 1
            if 0 <= index < len(versions):
                return versions[index].identifier
        print("Invalid selection, please try again.")


def _prompt_loader_metadata() -> ModLoaderMetadata:
    options = [loader for loader in LoaderType if loader != LoaderType.VANILLA]
    print("Select a mod loader:")
    for index, loader in enumerate(options, start=1):
        print(f"  {index}. {loader.value.capitalize()}")
    loader_choice: LoaderType
    while True:
        choice = input("Enter number: ").strip()
        if choice.isdigit():
            index = int(choice) - 1
            if 0 <= index < len(options):
                loader_choice = options[index]
                break
        print("Invalid selection, please try again.")
    loader_version = input("Loader version: ").strip()
    manifest = None
    custom_manifest_path = None
    if _prompt_yes_no("Provide a custom loader manifest?", default=False):
        manifest_path = input("Path to loader manifest JSON: ").strip()
        if manifest_path:
            with open(manifest_path, "r", encoding="utf-8") as handle:
                manifest_data = json.load(handle)
            manifest = LoaderManifest.from_dict(manifest_data)
            custom_manifest_path = manifest_path
    return ModLoaderMetadata(
        loader=loader_choice,
        version=loader_version,
        manifest=manifest,
        custom_manifest_path=custom_manifest_path,
    )


def _prompt_yes_no(question: str, default: bool = True) -> bool:
    suffix = " [Y/n]: " if default else " [y/N]: "
    while True:
        response = input(question + suffix).strip().lower()
        if not response:
            return default
        if response in {"y", "yes"}:
            return True
        if response in {"n", "no"}:
            return False
        print("Please respond with 'y' or 'n'.")


def _handle_mods(args: argparse.Namespace, manager: InstanceManager) -> int:
    if args.subcommand == "show":
        instance = manager.get_instance(args.instance_id)
        if not instance:
            print(f"Instance not found: {args.instance_id}")
            return 1
        mods = scan_mods(instance.mods_directory)
        if mods:
            print(f"Mods for {instance.name}:\n - " + "\n - ".join(mods))
        else:
            print(f"No mods found in {instance.mods_path}.")
        return 0

    if args.subcommand == "open":
        try:
            success = manager.open_mods_directory(args.instance_id)
        except ValueError as exc:  # Instance missing
            print(str(exc))
            return 1
        if success:
            print("Mods directory opened in file browser.")
        else:
            print("Unable to launch a file browser for this platform. Path printed below:")
            instance = manager.get_instance(args.instance_id)
            if instance:
                print(instance.mods_path)
        return 0

    if args.subcommand == "watch":
        try:
            new_mods = manager.watch_for_mod_drops(args.instance_id, duration=args.duration)
        except ValueError as exc:
            print(str(exc))
            return 1
        if new_mods:
            manager.refresh_mod_inventory(args.instance_id)
            print("Detected new mods: " + human_join(new_mods))
        else:
            print("No new mods detected during watch period.")
        return 0

    if args.subcommand == "refresh":
        try:
            mods = manager.refresh_mod_inventory(args.instance_id)
        except ValueError as exc:
            print(str(exc))
            return 1
        if mods:
            print(f"Inventory updated. Mods: {human_join(mods)}")
        else:
            print("No mods present in the directory.")
        return 0

    print("Unknown mods subcommand")
    return 1


if __name__ == "__main__":  # pragma: no cover - manual invocation only
    raise SystemExit(main())
