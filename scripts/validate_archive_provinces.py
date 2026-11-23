#!/usr/bin/env python3
"""Validate the 74-province seed against imported Step3Q records (not historicity).

Run from any working directory: python3 scripts/validate_archive_provinces.py
No external dependencies. Does not mutate imported source data.
"""
import csv
from collections import Counter
from decimal import Decimal, InvalidOperation
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv"
SEED = ROOT / "deliverables/03_provinces_SOURCE_SEED.csv"
PRESETS = {"Minimal": 43, "Central": 61, "Maximal": 74}
NUMERIC = {
    "central_annual_cereal_t_first_order": "step3K_grain_t",
    "central_economic_value_tGVE_first_order": "step3L_value_tGVE",
    "central_population_first_order": "estimated_residents",
}
TOL = Decimal("0.00000001")

def read(path):
    with path.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f, strict=True)
        assert reader.fieldnames and len(reader.fieldnames) == len(set(reader.fieldnames)), path
        rows = list(reader)
        assert all(None not in r and all(k is not None for k in r) for r in rows), path
        return rows

def decimal(value, where):
    try:
        number = Decimal(value)
        assert number.is_finite() and number >= 0, where
        return number
    except (InvalidOperation, TypeError) as exc:
        raise AssertionError(f"Invalid numeric value at {where}: {value!r}") from exc

def check():
    source, seed = read(SOURCE), read(SEED)
    assert len(source) == 178, f"Source rows: {len(source)}"
    assert len(seed) == 74, f"Seed rows: {len(seed)}"
    assert Counter(r["preset"] for r in source) == Counter(PRESETS)
    keys = [(r["preset"], r["sector_id"]) for r in source]
    assert len(set(keys)) == len(keys), "Duplicate source preset-sector key"
    source_by_key = dict(zip(keys, source))
    seed_ids = [r["sector_id"] for r in seed]
    assert len(set(seed_ids)) == 74, "Duplicate seed sector"
    assert set(seed_ids) == {r["sector_id"] for r in source}, "Sector ID set mismatch"
    assert {r["sector_id"] for r in source if r["preset"] == "Maximal"} == set(seed_ids)
    for row in seed:
        sector = row["sector_id"]
        maximal = source_by_key[("Maximal", sector)]
        assert row["subarea"] == maximal["subarea"], (sector, "subarea")
        assert row["owner_first_order"] == maximal["owner"], (sector, "owner")
        assert row["alignment_first_order"] == maximal["alignment"], (sector, "alignment")
        assert abs(decimal(row["area_km2_maximal"], sector) -
                   decimal(maximal["allocated_km2"], sector)) <= TOL, (sector, "area")
        for preset, flag in (("Minimal", "in_minimal"), ("Central", "in_central"),
                             ("Maximal", "in_maximal")):
            active = (preset, sector) in source_by_key
            assert row[flag] in ("0", "1"), (sector, flag)
            assert (row[flag] == "1") == active, (sector, preset, "membership")
        central = source_by_key.get(("Central", sector))
        for seed_field, source_field in NUMERIC.items():
            value = row[seed_field]
            if central is None:
                assert value == "", (sector, seed_field, "inactive Central must be blank")
            else:
                assert value != "", (sector, seed_field, "missing Central value")
                assert abs(decimal(value, sector) -
                           decimal(central[source_field], sector)) <= TOL, (sector, seed_field)
        assert row["source_path"] == SOURCE.relative_to(ROOT).as_posix(), sector
        assert row["status"] == "SOURCE_SEED_NOT_MAPPED", sector
        for field in ("adjacent_sector_ids_UNVERIFIED", "terrain_UNVERIFIED",
                      "pass_or_sea_routes_UNVERIFIED"):
            assert row[field] == "", (sector, field, "unverified map data unexpectedly filled")
    print("PASS: 178 unique source preset-sector records; 43/61/74 by preset.")
    print("PASS: 74 unique province IDs; membership, maximal metadata and area match.")
    print("PASS: 61 Central numeric triples match within absolute 1e-8; 13 inactive are blank.")
    print("NOT TESTED: history, archive binary SHA-256, route topology, or army deployments.")

if __name__ == "__main__":
    check()
