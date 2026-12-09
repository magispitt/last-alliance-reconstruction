#!/usr/bin/env python3
"""Recover the exact EVS v0.18 snapshot from the tracked Git bundle parts."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile
import os

def digest(data):
    return hashlib.sha256(data).hexdigest()

def git(*args, cwd=None):
    return subprocess.check_output(["git", *map(str, args)], cwd=cwd)

def main():
    root = Path(__file__).resolve().parents[1]
    checkpoint = root / "checkpoints" / "evs-v18"
    m = json.loads((checkpoint / "MANIFEST.json").read_text(encoding="utf-8"))
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--verify-only", action="store_true", help="Verify parts, bundle, commit and every restored member without writing the campaign directory.")
    p.add_argument("--local-archive", type=Path, help="Optional original owner-supplied ZIP to restore the two excluded assets locally; do not stage them in public Git without rights clearance.")
    a = p.parse_args()
    with tempfile.TemporaryDirectory(prefix="evs-v18-restore-") as temp:
        tmp = Path(temp)
        bundle = tmp / "snapshot.bundle"
        with bundle.open("wb") as out:
            for part in m["parts"]:
                b = (checkpoint / part["filename"]).read_bytes()
                if len(b) != part["bytes"] or digest(b) != part["sha256"]:
                    raise ValueError("Part integrity failure: " + part["filename"])
                out.write(b)
        if bundle.stat().st_size != m["size_bytes"] or digest(bundle.read_bytes()) != m["bundle_sha256"]:
            raise ValueError("Bundle integrity failure")
        repo = tmp / "snapshot"
        git("-c", "core.autocrlf=false", "clone", "--quiet", "--branch", "evs-v18-import", bundle, repo)
        if git("rev-parse", "HEAD", cwd=repo).decode().strip() != m["snapshot_commit"]:
            raise ValueError("Unexpected snapshot commit")
        source = repo / "campaigns" / "evs" / "v0.18"
        destination = root / "campaigns" / "evs" / "v0.18"
        archive_manifest = json.loads((source / "IMPORT_MANIFEST.json").read_text(encoding="utf-8"))
        if archive_manifest["archive_sha256"] != m["source_archive_sha256"]:
            raise ValueError("Archive manifest mismatch")
        entries = archive_manifest["files"]
        included = [f for f in entries if f["included"]]
        if len(included) != m["included_members"]:
            raise ValueError("Wrong file count")
        if {f["path"] for f in entries if not f["included"]} != set(m["excluded"]):
            raise ValueError("Exclusions differ")
        for f in included:
            q = source / f["path"]
            if q.stat().st_size != f["bytes"] or digest(q.read_bytes()) != f["sha256"]:
                raise ValueError("Restored file integrity failure: " + f["path"])
        if sum(f["bytes"] for f in included) != m["included_bytes"]:
            raise ValueError("Restored byte count mismatch")
        if a.local_archive:
            if digest(a.local_archive.read_bytes()) != m["source_archive_sha256"]:
                raise ValueError("Local original archive checksum mismatch")
            with zipfile.ZipFile(a.local_archive) as z:
                for f in entries:
                    if f["included"]:
                        continue
                    b = z.read(f["path"])
                    if len(b) != f["bytes"] or digest(b) != f["sha256"]:
                        raise ValueError("Excluded asset checksum failure: " + f["path"])
                    if not a.verify_only:
                        target = destination / f["path"]
                        if target.exists() and digest(target.read_bytes()) != f["sha256"]:
                            raise ValueError("Refusing to overwrite modified file: " + str(target))
        print("Verified", len(included), "original files and exact snapshot commit", m["snapshot_commit"])
        if a.verify_only:
            return
        files = [f["path"] for f in included] + ["IMPORT_MANIFEST.json"]
        # Check all existing files before copying any of the recovered files.
        for name in files:
            target = destination / name
            if target.exists() and digest(target.read_bytes()) != digest((source / name).read_bytes()):
                raise ValueError("Refusing to overwrite modified file: " + str(target))
        for name in files:
            target = destination / name
            target.parent.mkdir(parents=True, exist_ok=True)
            if not target.exists():
                shutil.copyfile(source / name, target)
        if a.local_archive:
            with zipfile.ZipFile(a.local_archive) as z:
                for name in m["excluded"]:
                    target = destination / name
                    target.parent.mkdir(parents=True, exist_ok=True)
                    if not target.exists():
                        target.write_bytes(z.read(name))
            # Ignore the optional local inputs without changing the tracked .gitignore.
            exclude = Path(git("rev-parse", "--git-path", "info/exclude", cwd=root).decode().strip())
            if not exclude.is_absolute():
                exclude = root / exclude
            exclude.parent.mkdir(parents=True, exist_ok=True)
            with exclude.open("a", encoding="utf-8") as f:
                for name in m["excluded"]:
                    f.write("\n/campaigns/evs/v0.18/" + name + "\n")
        print("Restored", destination)
        if not a.local_archive:
            print("Two optional source/reference assets remain excluded pending public redistribution review.")
        print("No push or CI performed.")

if __name__ == "__main__":
    main()
