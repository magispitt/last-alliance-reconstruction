#!/usr/bin/env python3
"""Reconcile a two-squadron historical sample; conditional inverse transfers only."""
import csv, io
from decimal import Decimal, ROUND_CEILING
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
ROSTER=ROOT/'research/proposals/LA-R3-armada-two-squadrons-20261129.csv'
SOURCE=ROOT/'deliverables/02_phase_case_reconciliation_CONDITIONAL.csv'
OUTPUT=ROOT/'research/proposals/LA-R3-armada-roster-inverse-20261129.csv'
FIELDS=["preset","step4d_case","scope","upward_rounded_reference_NOT_DEPLOYMENT","min_hulls_Portugal_coruna","min_hulls_Castile_coruna","min_hulls_Combined_coruna","min_hulls_Large_only_coruna","min_hulls_Auxiliaries_coruna","min_hulls_Lisbon_max_individual_not_limit","classification"]
def read(path):
    with path.open(encoding='utf-8',newline='') as f: return list(csv.DictReader(f))
def rates():
    rows=read(ROSTER)
    assert len(rows)==27 and len({(r['squadron'],r['ordinal']) for r in rows})==27
    cols=('reported_tonnage','soldiers_lisbon','soldiers_coruna','sailors_lisbon','sailors_coruna')
    p=[r for r in rows if r['squadron']=='Portugal']
    c=[r for r in rows if r['squadron']=='Castile']
    big=[r for r in rows if r['role_group']=='larger_hull']
    aux=[r for r in rows if r['role_group']=='small_auxiliary']
    assert (len(p),len(c),len(big),len(aux))==(11,16,23,4)
    def sums(a): return tuple(sum(int(r[k]) for r in a) for k in cols)
    assert sums(p)==(6776,2675,2647,1171,1058)
    assert sums(c)==(8714,2458,2579,1719,1229)
    assert sums(rows)==(15490,5133,5226,2890,2287)
    assert sums(big)[2]==5050 and sums(aux)[2]==176
    maximum=max(int(r['soldiers_lisbon']) for r in rows)
    assert maximum==415
    return [(sums(a)[2],len(a)) for a in (p,c,rows,big,aux)]+[(maximum,1)]
def build():
    ratios=rates()
    rows=read(SOURCE)
    assert len(rows)==21 and len({(r['preset'],r['step4d_case']) for r in rows})==21
    f=io.StringIO(newline='')
    w=csv.writer(f,lineterminator='\n')
    w.writerow(FIELDS)
    for r in rows:
        assert Decimal(r['max_abs_diff'])==0 and r['exact_deployed_good']==r['exact_deployed_evil']=='UNKNOWN'
        g,e=(int(Decimal(r[k]).to_integral_value(rounding=ROUND_CEILING)) for k in ('good_recomputed','evil_recomputed'))
        for scope,n in [('Good',g),('Evil',e),('Combined_optional_scope',g+e)]:
            hulls=[(n*d+num-1)//num for num,d in ratios]
            assert all(k*num>=n*d and (k-1)*num<n*d for k,(num,d) in zip(hulls,ratios))
            w.writerow([r['preset'],r['step4d_case'],scope,n,*hulls,'CONDITIONAL_CASE'])
    return f.getvalue()
if __name__=='__main__':
    result=build()
    assert len(list(csv.DictReader(io.StringIO(result))))==63
    assert result==OUTPUT.read_text(encoding='utf-8')
    print('PASS: 27 roster rows reconcile to five published quantities per squadron; 63 inverse comparisons reproduce exactly')
