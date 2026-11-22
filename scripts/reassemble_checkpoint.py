#!/usr/bin/env python3
"""Reassemble cumulative research checkpoint from GitHub-tracked binary parts.
No network/API credentials needed. Run from repository root:
python3 scripts/reassemble_checkpoint.py --verify
"""
from pathlib import Path
from zipfile import ZipFile
import argparse, hashlib, json

ROOT=Path(__file__).resolve().parents[1]

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--out",type=Path,default=Path("/tmp/last_alliance_reconstruction_cumulative.zip"))
    p.add_argument("--verify",action="store_true")
    args=p.parse_args()
    manifest=json.loads((ROOT/"checkpoints/MANIFEST.json").read_text())
    args.out.parent.mkdir(parents=True,exist_ok=True)
    total=0
    digest=hashlib.sha256()
    with args.out.open("wb") as out:
        for part in manifest["parts"]:
            path=ROOT/"checkpoints"/part["filename"]
            if not path.is_file():
                raise FileNotFoundError(path)
            data=path.read_bytes()
            assert len(data)==part["size_bytes"], f"Part size mismatch: {path}"
            assert hashlib.sha256(data).hexdigest()==part["sha256"], f"Part SHA mismatch: {path}"
            total+=len(data)
            out.write(data)
            digest.update(data)
    assert total==manifest["binary_size"], "Archive byte count mismatch"
    assert digest.hexdigest()==manifest["sha256"], "Archive SHA256 mismatch"
    if args.verify:
        with ZipFile(args.out) as archive:
            bad=archive.testzip()
            if bad: raise RuntimeError(f"ZIP integrity failure: {bad}")
    print("Verified",args.out,"bytes:",total,"SHA256:",digest.hexdigest())

if __name__=="__main__":
    main()
