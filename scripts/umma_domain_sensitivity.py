#!/usr/bin/env python3
"""LA-R3-001: read-only diagnostic of Umma institutional-area definitions.

NOT an accepted correction, and NOT a full Step3Q model rerun.
Run: python3 scripts/umma_domain_sensitivity.py
"""
import csv
from decimal import Decimal as D
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv"
IDS = ("MO05", "KH02", "RH01", "RH02")
F0 = D("127") / D("2000")
CASES = {
    "reported_institutional_127km2": F0,
    "governor_plus_allotments_cropped": (D("4984") + D("4318")) / D("200000"),
    "governor_plus_fallow_plus_allotments": (D("4984") * 2 + D("4318")) / D("200000"),
}
PRESETS = ("Minimal", "Central", "Maximal")


def main():
    with SOURCE.open(encoding="utf-8-sig", newline="") as stream:
        rows = list(csv.DictReader(stream))
    selected = {(r["preset"], r["sector_id"]): r for r in rows if r["sector_id"] in IDS}
    assert len(selected) == 10, f"Expected 2 Minimal + 4 Central + 4 Maximal records, got {len(selected)}"
    assert sum(D(selected[("Central", s)]["step3K_grain_t"]) for s in IDS) == D("621712.23")
    assert sum(D(selected[("Central", s)]["step3L_value_tGVE"]) for s in IDS) == D("4845588.5580310629")
    assert F0 == D("0.0635")
    assert CASES["governor_plus_allotments_cropped"] == D("0.04651")
    assert CASES["governor_plus_fallow_plus_allotments"] == D("0.07143")

    print("SOURCE_OBSERVATION: Umma institutional records, NOT total cultivated territory.")
    print("CONDITIONAL_CASE: illustrative linear cereal scaling only; not an approved model change.")
    print("Preset,Case,RegionCount,ExistingCereals_tyr,IllustrativeCereals_tyr,IllustrativeDelta_tyr")
    for preset in PRESETS:
        active = [selected[(preset, s)] for s in IDS if (preset, s) in selected]
        base = sum((D(r["step3K_grain_t"]) for r in active), D(0))
        for case, fraction in CASES.items():
            illustrative = base * fraction / F0
            print(f"{preset},{case},{len(active)},{base},{illustrative:.5f},{illustrative-base:.5f}")
    print("Unchanged approved Good/Evil/Independent estimates: all presets. Do not rescale tGVE or population.")
    print("Caution: 127 km2 reported and 142.86 km2 literal sum conflict; categories may overlap.")


if __name__ == "__main__":
    main()
