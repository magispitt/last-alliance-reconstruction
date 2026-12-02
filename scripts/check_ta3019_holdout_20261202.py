"""Independent regression of first TA3019 conditional area transfers; no fitting.
Run from repository root: python scripts/check_ta3019_holdout_20261202.py
"""
import csv, json, math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
P = ROOT / "research/proposals/TA3019_holdout_validation_20261202.json"
def rows(p):
    with (ROOT / p).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))

def check(d, sectors, factions):
    assert len(sectors) == 178 and len(factions) == 39
    assert len({(x["preset"], x["sector_id"]) for x in sectors}) == 178
    assert len({(x["preset"], x["faction"]) for x in factions}) == 39
    close = lambda a, b: math.isclose(a, b, rel_tol=1e-12, abs_tol=1e-9)
    for x in sectors:
        assert close(float(x["estimated_residents"]) * float(x["reference_field_fraction_of_population"]), float(x["field_army_comparator"]))
    cases = d["cases"]
    assert len(cases) == 30 and len({(x["preset"], x["faction"], x["scenario"]) for x in cases}) == 30
    cols = {"population":"estimated_residents", "field":"field_army_comparator", "roman90":"roman_all_in_vs_step3M_field_comparator_90d", "roman365":"roman_all_in_vs_step3M_field_comparator_365d", "grain":"step3K_grain_t"}
    fc = {"population":"population_A2_reference", "field":"field_muster_A2_reference", "roman90":"roman90_A2_not_deployment", "roman365":"roman365_A2_population_scaled_derived"}
    for c in cases:
        if c["scenario"].startswith("A2 unchanged"):
            f, = [x for x in factions if x["preset"] == c["preset"] and x["faction"] == c["faction"]]
            assert all(close(c[k], float(f[v])) for k,v in fc.items())
            continue
        ss = [x for x in sectors if x["preset"] == c["preset"] and x["sector_id"] in c["source_sectors"]]
        assert len(ss) == len(c["source_sectors"])
        area = sum(float(x["allocated_km2"]) for x in ss)
        assert close(area, c["source_area_km2"])
        if c["faction"] == "Rohan":
            target = 52763 * 2.589988110336
        elif c["scenario"].startswith("Fonstad"):
            target = 486776 * 2.589988110336
        else:
            target = area
        assert close(target, c["area_km2"]) and close(target/area, c["area_ratio"])
        for k,v in cols.items():
            assert close(c[k], target/area * sum(float(x[v]) for x in ss)), (c["preset"], c["faction"], c["scenario"], k)
    return len(cases)

if __name__ == "__main__":
    d = json.loads(P.read_text(encoding="utf-8"))
    print("PASS: TA3019 conditional cases:", check(d, rows(d["sources"]["sector"]), rows(d["sources"]["faction"])))
