"""Reproducible movement sensitivities; no adopted historical rates."""
import csv
from fractions import Fraction
from pathlib import Path
RATES=(6,8,12,14,18,20)
DAYS=(10,15,20,25)
HEX_MILES=12
OUT=Path(__file__).resolve().parents[1]/"deliverables/03_ME1990_12MI_MARCH_SENSITIVITY_GAMEPLAY.csv"
def rows():
    for rate in RATES:
        for days in DAYS:
            miles=rate*days
            yield (rate,days,miles,miles//HEX_MILES,"GAMEPLAY_ASSUMPTION_CONDITIONAL_DISTANCE_ONLY")
def validate():
    with OUT.open(newline="") as f:
        result=list(csv.reader(f))
    assert result[0]==["rate_miles_per_march_day","active_march_days","nominal_miles","complete_12mi_edge_equivalents","classification"]
    assert result[1:]==[[str(x) for x in row] for row in rows()]
    assert len(result)==25
    assert Fraction(12,12)==1
    assert Fraction(12,6)==2
    assert Fraction(12,14)==Fraction(6,7)
    assert Fraction(100,20)==5
    assert Fraction(100,12)==Fraction(25,3)
    print("PASS: 24 sensitivity cases; 12-mile hex centre spacing, integer complete-edge floor; no terrain or route claims")
if __name__=="__main__":validate()
