#!/usr/bin/env python3
"""Check committed scenario engine replay against an independently calculated turn ledger.

All strengths, tokens, geography and victory rules are GAMEPLAY_ASSUMPTION.
"""
import csv
from pathlib import Path
from alpha_scenario import replay

ROOT = Path(__file__).resolve().parents[1]
SCENARIO = ROOT / "deliverables/alpha_gondor_morannon_recruit_variant.json"
TRACE = ROOT / "deliverables/alpha_gondor_morannon_recruit_expected_trace.csv"

def test():
    trace = replay(SCENARIO)
    with TRACE.open(newline="", encoding="utf-8") as f:
        expected = list(csv.DictReader(f))
    assert len(trace) == len(expected) == 4
    for i, (result, row) in enumerate(zip(trace, expected), 1):
        assert result["turn"] == i == int(row["turn"])
        for side, key in (("Good", "goodIncome"), ("Evil", "evilIncome")):
            assert result["income"][side] == int(row[key]), (i, key)
        for side, key in (("Good", "goodTokens"), ("Evil", "evilTokens")):
            assert result["tokens"][side] == int(row[key]), (i, key)
        for side, prefix in (("Good", "good"), ("Evil", "evil")):
            army = result["armies"].get(side)
            assert (army[0] if army else "") == row[prefix+"Army"], (i, prefix)
            assert (str(army[1]) if army else "") == row[prefix+"Strength"], (i, prefix)
            assert sum(v == side for v in result["control"].values()) == int(row[prefix+"Provinces"]), (i, prefix)
        assert (result["battle"] or "none") == row["battle"], i
        assert (result["winner"] or "") == row["winner"], i
    assert trace[-1]["winner"] == "Good"
    print("PASS: four-turn defensive-recruitment scenario and 52 replay fields")

if __name__ == "__main__":
    test()
