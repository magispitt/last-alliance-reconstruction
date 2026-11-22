# Full research archive — imported into GitHub

**Status:** Successfully committed to the private repository on 2026-11-22 at commit `ed038f63c00085b5fcffbf83cd3dddba6fbc84b4`.

The complete cumulative ZIP (36,508,678 bytes) was split into 18 Git binary blobs under `checkpoints/parts/`. The method was necessary because the connected upload tool could not transfer the entire file in one GitHub API request. The parts reconstruct the complete ZIP byte-for-byte.

Use:

```bash
python3 scripts/reassemble_checkpoint.py --verify
python3 scripts/import_checkpoint.py /tmp/last_alliance_reconstruction_cumulative.zip
```

The expected SHA-256 is `3aad084eedec7029876e5a131cc4c5f70588b6db176196817b776fcad4449e16`, declared in `checkpoints/MANIFEST.json`. Per-part hashes are verified by the reassembly script. The outer ZIP includes earlier research archives recursively.

The actively useful Step3Q regional source CSVs, Step3L economic-sector tables and Step4D research tables/scripts have also been imported in readable form under `archive/stages/`; access those directly for ordinary hourly work, avoiding unnecessary 36.5MB archive decompression.

The archive is private. Do not copy third-party copyrighted books into a public repository. Keep historical source quotations within relevant copyright limits. Do not overwrite earlier frozen baseline data.

**No user upload is needed now.** The next step is running repository validation and continuing milestone-oriented research.
