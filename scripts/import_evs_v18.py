#!/usr/bin/env python3
"""Import the exact recovered EVS release into Git's working tree, without pushing."""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import shutil
import tempfile
import zipfile

EXPECTED = "da6c319086415e25a9582cd7a4300b356d616c79263ef4353574b5c7118c9e95"
REVIEW = {
    "extended_map.png",
    "economic_review/source/economic-geometry/SA3429_Custom_Claim_Cells.geojson",
}

def digest(data):
    return hashlib.sha256(data).hexdigest()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--include-reviewed-inputs", action="store_true",
                        help="Only use after confirming public redistribution permission.")
    args = parser.parse_args()
    archive = args.archive.resolve()
    if digest(archive.read_bytes()) != EXPECTED:
        parser.error("Archive SHA-256 differs from the recovered v0.18 release.")
    root = Path(__file__).resolve().parents[1]
    dest = root / "campaigns" / "evs" / "v0.18"
    if dest.exists():
        parser.error("Destination exists. Refusing to overwrite.")
    dest.parent.mkdir(parents=True, exist_ok=True)
    staging = Path(tempfile.mkdtemp(prefix=".evs-v18-import-", dir=dest.parent))
    manifest = {"archive_sha256": EXPECTED, "files": []}
    try:
        with zipfile.ZipFile(archive) as z:
            bad = z.testzip()
            if bad:
                raise ValueError("Corrupt archive member: " + bad)
            seen = set()
            for info in z.infolist():
                if info.is_dir():
                    continue
                name = info.filename
                p = PurePosixPath(name)
                if p.is_absolute() or ".." in p.parts or "\\" in name or ":" in name or name in seen:
                    raise ValueError("Unsafe or duplicate path: " + name)
                seen.add(name)
                data = z.read(info)
                include = name not in REVIEW or args.include_reviewed_inputs
                manifest["files"].append({
                    "path": name, "bytes": len(data), "sha256": digest(data),
                    "included": include,
                    "reason": None if include else "Redistribution permission/provenance review required",
                })
                if include:
                    out = staging.joinpath(*p.parts)
                    out.parent.mkdir(parents=True, exist_ok=True)
                    out.write_bytes(data)
            if len(seen) != 91:
                raise ValueError("Expected exactly 91 regular files.")
        (staging / "IMPORT_MANIFEST.json").write_text(
            json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        staging.rename(dest)
    except BaseException:
        shutil.rmtree(staging, ignore_errors=True)
        raise
    print("Imported to", dest)
    print("Included:", sum(f["included"] for f in manifest["files"]),
          "of", len(manifest["files"]), "archive members.")
    print("Review provenance and git status; no commit or push has been performed.")
    for f in manifest["files"]:
        if not f["included"]:
            print("Excluded pending rights review:", f["path"], f["sha256"])

if __name__ == "__main__":
    main()
