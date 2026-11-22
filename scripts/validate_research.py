#!/usr/bin/env python3
"""Offline, standard-library validation of the repository's sourced reference files.

These reference figures are conditional historical-analogue outputs, NOT army
deployments. This script deliberately does not certify the historical hypotheses.
"""
from __future__ import annotations

import csv
import json
from math import isfinite
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / "research" / "reference"
QUEUE = ROOT / "research" / "queue.json"
STATE = ROOT / "research" / "state.json"

def read_csv(name):
    with (REF / name).open(newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))

def near(a, b, tol=0.05):
    assert abs(a - b) <= tol, f"Mismatch: {a} vs {b}; tolerance={tol}"

def main():
    factions = read_csv("central_faction_baseline.csv")
    assert len(factions) == 13, "Expected seven Good, five Evil and one Independent faction"
    assert len(set(row["faction"] for row in factions)) == 13
    assert sum(r["alignment"] == "Good" for r in factions) == 7
    assert sum(r["alignment"] == "Evil" for r in factions) == 5
    assert sum(r["alignment"] == "Independent" for r in factions) == 1

    for row in factions:
        for field in ("population_A2_reference", "field_muster_A2_reference",
                      "roman90_A2_not_deployment",
                      "roman365_A2_population_scaled_derived", "cereal_t_y_frozen"):
            v = float(row[field])
            assert isfinite(v) and v >= 0, (row["faction"], field)
    good = sum(float(r["roman90_A2_not_deployment"]) for r in factions if r["alignment"]=="Good")
    evil = sum(float(r["roman90_A2_not_deployment"]) for r in factions if r["alignment"]=="Evil")
    near(good, 38963.772953)
    near(evil, 17041.133179)

    cases = read_csv("phase_comparators.csv")
    assert len(cases) == 7
    for row in cases:
        for col in ("good_troops_conditional", "evil_troops_conditional"):
            assert isfinite(float(row[col])) and float(row[col]) > 0
        assert "UNKNOWN" in row["note"] or "not" in row["note"].lower() or "only" in row["note"].lower()
    roman = [r for r in cases if r["case"] == "Dagorlad Roman-style financing"]
    assert len(roman) == 1
    near(float(roman[0]["good_troops_conditional"]), good)
    near(float(roman[0]["evil_troops_conditional"]), evil)

    with QUEUE.open(encoding="utf-8") as f:
        queue = json.load(f)["items"]
    assert len(queue) >= 5
    ids = [x["id"] for x in queue]
    assert len(ids) == len(set(ids))
    assert all(x.get("question") and x.get("evidence_needed") for x in queue)

    with STATE.open(encoding="utf-8") as f:
        state = json.load(f)
    assert state["first_order_baseline"].startswith("Step3Q")
    assert isinstance(state["full_archive_imported"], bool)
    with (ROOT / "research" / "sources" / "source_registry.csv").open(newline="",encoding="utf-8") as f:
        registry = list(csv.DictReader(f))
    assert len({x["source_id"] for x in registry}) == len(registry)
    print("OK: Central data, chronology comparators, queue and provenance are internally consistent.")
    print(f"REFERENCE ONLY: Good {good:.3f}; Evil {evil:.3f} 90-day institutional comparators.")
    print("Actual armies: UNKNOWN.")

if __name__ == "__main__":
    main()
