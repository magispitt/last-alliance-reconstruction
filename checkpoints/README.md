# Cumulative research archive

The full historical research archive is now stored in GitHub as **18 binary parts**, because the available import connection could not transfer the 36.5MB blob in one request. No local user upload is required.

Run `python3 scripts/reassemble_checkpoint.py --verify` to reconstruct it and verify original SHA-256. The authoritative part hashes and archive checksum are in `MANIFEST.json`.

The parts are immutable; do not rewrite or create fresh nested binary checkpoints each hourly run. Instead commit editable CSV, Python and Markdown sources incrementally and create occasional release exports.

This source ZIP includes earlier cumulative history and a prior GitHub automation planning note. Its embedded instructions may predate the current `docs/DELIVERY_ROADMAP.md` and hourly task; use the newer repository instructions for ongoing work.
