#!/usr/bin/env python3
"""Conditional inverse Great Armament capacity checks; no historical adoption."""
import csv
import io
import argparse
from decimal import Decimal, ROUND_CEILING, ROUND_HALF_UP
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'deliverables/02_phase_case_reconciliation_CONDITIONAL.csv'
OUTPUT=ROOT/'research/proposals/LA-R3-great-armament-inverse-thresholds-20261129.csv'
FIELDS=["preset","step4d_case","scope","reference_ceiling_rounded_up_NOT_DEPLOYMENT","required_island_population_pct_if_15m","min_hulls_athenian_galleys_only","min_hulls_athenian_counted_hulls","min_hulls_spanish_19000_nominal130","min_hulls_spanish_21855_nominal130","classification"]
RATES=((6400,136),(6400,267),(19000,130),(21855,130))
def ceildiv(n,d):
    return (n+d-1)//d

def build(source=SOURCE):
    with source.open(encoding='utf-8',newline='') as f:
        rows=list(csv.DictReader(f))
    if len(rows)!=21 or len({(r['preset'],r['step4d_case']) for r in rows})!=21:
        raise ValueError('Expected 21 reconciled cases')
    output=io.StringIO(newline='')
    w=csv.writer(output,lineterminator='\n')
    w.writerow(FIELDS)
    for r in rows:
        if Decimal(r['max_abs_diff'])!=0 or r['exact_deployed_good']!='UNKNOWN' or r['exact_deployed_evil']!='UNKNOWN':
            raise ValueError('Unexpected source reconciliation or deployment')
        g,e=(int(Decimal(r[k]).to_integral_value(rounding=ROUND_CEILING)) for k in ('good_recomputed','evil_recomputed'))
        for scope,n in [('Good',g),('Evil',e),('Combined_optional_scope',g+e)]:
            pct=(Decimal(n)/150000).quantize(Decimal('0.000001'),rounding=ROUND_HALF_UP)
            w.writerow([r['preset'],r['step4d_case'],scope,n,pct,*[ceildiv(n*d,num) for num,d in RATES],'CONDITIONAL_CASE'])
    return output.getvalue()

def test():
    result=build()
    rows=list(csv.DictReader(io.StringIO(result)))
    assert len(rows)==63
    assert len({(r['preset'],r['step4d_case'],r['scope']) for r in rows})==63
    for r in rows:
        n=int(r[FIELDS[3]])
        for field,(num,d) in zip(FIELDS[5:9],RATES):
            k=int(r[field])
            assert k*num>=n*d and (k-1)*num<n*d
    assert result==OUTPUT.read_text(encoding='utf-8')
    print('PASS: 63 conditional inverse thresholds, exact integer minimality and reproducibility')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--write',action='store_true')
    args=p.parse_args()
    if args.write: OUTPUT.write_text(build(),encoding='utf-8')
    else: test()
