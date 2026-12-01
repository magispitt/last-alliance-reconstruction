"""Verify the bounded northern mobilisation planning ledger against frozen inputs.

Does not mobilise banners, authorise access, or deliver grain.
Run: python scripts/check_me1990_northern_mobilisation.py
"""
import csv
import itertools
import json
from decimal import Decimal as D, ROUND_FLOOR
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LEDGER = ROOT / "deliverables/02_ME1990_NORTHERN_MOBILISATION_SENSITIVITY_GAMEPLAY.json"

def floor(x):
    return int(x.to_integral_value(rounding=ROUND_FLOOR))

def read_csv(path):
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))

def check(doc, source, budgets):
    assert len(source) == 178 and len(budgets) == 234
    assert doc["classification"] == "GAMEPLAY_ASSUMPTION"
    policy = doc["policy"]
    assert not policy["automatic_reinforcement"] and not policy["physical_grain_authorized"]
    assert not policy["passage"] and not policy["supply_permissions"]
    assert policy["actual_deployment"] == "UNKNOWN"
    assert (policy["hex_area_km2"], policy["kg_per_sp_day"], policy["phase_budget_year"]) == (323, 850, 3434)
    sites = doc["sites"]
    assert {(s["faction"], s["sector"], s["tile"]) for s in sites} == {
        ("Imladris", "IM01", "I2026-C092-R040"),
        ("Lorinand", "LO01", "I2026-C102-R054")}
    for key in ("controller", "banner", "unit"):
        assert len({s[key] for s in sites}) == len(sites) == 2
    expected = {}
    for preset, site, scale, pct, days in itertools.product(
        ("Minimal", "Central", "Maximal"), sites, (500, 1000, 2000), (0, 1, 5), (30, 90, 180)
    ):
        sr = [x for x in source if x["preset"] == preset and x["sector_id"] == site["sector"]]
        br = [x for x in budgets if x["preset"] == preset and x["phase_year"] == "3434"
              and x["inclusion_mode"] == "core" and x["faction"] == site["budget_faction"]]
        assert len(sr) == len(br) == 1
        s, b = sr[0], br[0]
        assert s["owner"] == site["faction"]
        assert b["actual_deployed_troops"] == "UNKNOWN" and b["classification"] == "GAMEPLAY_ASSUMPTION"
        area = D(s["allocated_km2"])
        gross = floor(D(s["step3K_grain_t"]) * 1000)
        assert area >= 323 and gross >= 0
        sp = int(b["sp_scale_" + str(scale)])
        assert sp > 0
        total = gross * pct // 100
        local = floor(D(total) * 323 / area)
        off = total - local
        demand = sp * 850 * days
        assert 0 <= local <= total and local + off == total
        key = (preset, site["faction"], scale, pct, days)
        expected[key] = dict(preset=preset, faction=site["faction"], sector=site["sector"],
            tile=site["tile"], scale=scale, sp=sp, access_pct=pct, days=days,
            demand_kg=demand, local_access_kg=local, offmap_access_kg_NOT_DELIVERED=off,
            local_shortfall_kg=max(0, demand-local),
            shortfall_if_all_delivered_kg=max(0, demand-total), classification="GAMEPLAY_ASSUMPTION")
    actual = {(x["preset"], x["faction"], x["scale"], x["access_pct"], x["days"]): x for x in doc["cases"]}
    assert len(doc["cases"]) == len(actual) == len(expected) == 162
    assert actual == expected
    return len(actual)

if __name__ == "__main__":
    doc = json.loads(LEDGER.read_text(encoding="utf-8"))
    print("PASS: northern mobilisation cases:", check(doc,
        read_csv(ROOT / doc["source_files"]["sector"]),
        read_csv(ROOT / doc["source_files"]["budget"])))
