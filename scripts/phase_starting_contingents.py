#!/usr/bin/env python3
"""Build draft strategic SP setup choices, never historical troop deployment."""
import argparse
import csv
import io
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'deliverables/02_phase_ledger_CONDITIONAL.csv'
OUTPUT = ROOT / 'deliverables/02_phase_starting_contingents_GAMEPLAY.csv'
SCALES = (500, 1000, 2000)
MODES = ('core', 'expanded')
FIELDS = ["preset","phase_year","faction","alignment","participation_class","archive_period_flag","inclusion_mode","selection","comparator_key","comparator_value_NOT_DEPLOYED","sp_scale_500","sp_scale_1000","sp_scale_2000","actual_deployed_troops","classification"]
CORE_3441 = {'Gondor','Arnor','Lindon','Imladris','Mordor'}

def selection(row, mode):
    if row['alignment'] == 'Independent':
        return 'INDEPENDENT_NO_COALITION_SP'
    year, faction = row['phase_year'], row['faction']
    if year == '3429':
        if faction in ('Gondor','Mordor'):
            return 'CORE'
        if mode == 'expanded' and row['alignment'].startswith('Evil'):
            return 'OPTIONAL'
        return 'NOT_SELECTED'
    if year == '3434':
        if row['participation_class'] == 'ATTESTED_ACTIVE':
            return 'CORE'
        return 'OPTIONAL' if mode == 'expanded' else 'NOT_SELECTED'
    if year == '3441':
        if faction in CORE_3441:
            return 'CORE'
        return 'OPTIONAL' if mode == 'expanded' else 'NOT_SELECTED'
    raise ValueError('Unsupported phase')

def points(value, scale, selected):
    amount = Decimal(value)
    if not amount.is_finite() or amount < 0:
        raise ValueError('Invalid comparator')
    if not selected or not amount:
        return 0
    return max(1, int((amount / scale).to_integral_value(rounding=ROUND_HALF_UP)))

def build(source=SOURCE):
    with source.open(encoding='utf-8', newline='') as handle:
        rows = list(csv.DictReader(handle))
    keys = {(r['preset'],r['phase_year'],r['faction']) for r in rows}
    if len(rows)!=117 or len(keys)!=117 or {r['preset'] for r in rows}!={'Minimal','Central','Maximal'} or {r['phase_year'] for r in rows}!={'3429','3434','3441'}:
        raise ValueError('Unexpected phase ledger shape')
    if any(r['deployed_troops']!='UNKNOWN' for r in rows):
        raise ValueError('Unexpected historical deployment data')
    out=[]
    for row in rows:
        for mode in MODES:
            sel=selection(row,mode)
            key='roman365_A2_population_scaled_derived' if row['phase_year']=='3441' else 'roman90_A2_not_deployment'
            value=row[key]
            result={k:row[k] for k in FIELDS[:6]}
            result.update(inclusion_mode=mode, selection=sel, comparator_key=key,
                          comparator_value_NOT_DEPLOYED=value,
                          actual_deployed_troops='UNKNOWN',classification='GAMEPLAY_ASSUMPTION')
            for scale in SCALES:
                result[f'sp_scale_{scale}']=points(value,scale,sel in ('CORE','OPTIONAL'))
            out.append(result)
    return out

def render(rows):
    stream=io.StringIO(newline='')
    writer=csv.DictWriter(stream, fieldnames=FIELDS,lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    return stream.getvalue()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    generated=render(build())
    if args.check:
        if OUTPUT.read_text(encoding='utf-8')!=generated:
            raise SystemExit('Stale gameplay contingents')
        print('PASS: 234 gameplay contingent rows match source ledger')
    else:
        OUTPUT.write_text(generated,encoding='utf-8')
