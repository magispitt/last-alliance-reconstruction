#!/usr/bin/env python3
"""Extract source documents and calculations from cumulative checkpoint archives.

Use locally after downloading the research ZIP. Output text/CSV/JSON/Python
research files into import-output/ (ignored by Git until reviewed).
Does not assume a ZIP's contents are historically correct.
"""
import argparse
import hashlib
import io
from pathlib import Path
from zipfile import ZipFile

ALLOWED={".md",".txt",".csv",".json",".py"}
MAX_DEPTH=64
MAX_MEMBER_SIZE=15_000_000

def descend(zfile, destination, prefix, depth=0):
    if depth>MAX_DEPTH:
        raise RuntimeError("Excessive nested ZIP depth; verify source archive before increasing limit")
    with ZipFile(zfile) as z:
        for item in z.infolist():
            if item.is_dir():
                continue
            if item.file_size > MAX_MEMBER_SIZE and not item.filename.lower().endswith(".zip"):
                continue
            path=Path(item.filename)
            if path.is_absolute() or ".." in path.parts:
                raise ValueError(f"Unsafe archive path: {item.filename}")
            if path.suffix.lower()==".zip":
                data=z.read(item)
                tag=path.stem.replace(" ","_")
                descend(io.BytesIO(data),destination,prefix/(tag + "_unpacked"),depth+1)
            elif path.suffix.lower() in ALLOWED:
                out=destination/prefix/path
                out.parent.mkdir(parents=True,exist_ok=True)
                if out.exists():
                    raise ValueError(f"Conflicting import path: {out}")
                out.write_bytes(z.read(item))

def main():
    p=argparse.ArgumentParser()
    p.add_argument("zipfile",type=Path)
    p.add_argument("--out",type=Path,default=Path("import-output"))
    args=p.parse_args()
    sha=hashlib.sha256(args.zipfile.read_bytes()).hexdigest()
    print("Import source SHA256:",sha)
    descend(args.zipfile,args.out,Path(args.zipfile.stem+"_unpacked"))
    print("Extracted textual research to",args.out)
    print("Review contents before committing. Do not publish third-party book PDFs.")

if __name__=="__main__":
    main()
