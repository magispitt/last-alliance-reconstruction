"""Opening 47-cell economic ledger: conditional area allocation, not mapped historical production.
All conversions are GAMEPLAY_ASSUMPTION. Source first-order rows are read-only.
"""
import argparse,csv,json,collections
from decimal import Decimal as D, ROUND_FLOOR
from pathlib import Path
from copy import deepcopy
from me1990_banners import make_state
from me1990_winter import initialize, revenue, connected
from me1990_calendar import Calendar
ROOT=Path(__file__).resolve().parents[1]
CONFIG=ROOT/'deliverables/03_ME1990_BRANCHING_RESOURCE_CROSSWALK_GAMEPLAY.json'
SETUP=ROOT/'deliverables/05_ME1990_REAL_OPENING_SLICE_EXERCISE.json'
BUDGET=ROOT/'deliverables/02_phase_starting_contingents_GAMEPLAY.csv'
PRESETS=('Minimal','Central','Maximal')
FISCAL={'english':'step3N_english_military_budget_tGVE_year','roman':'step3N_roman_military_budget_tGVE_year'}
def floor(x):return int(x.to_integral_value(rounding=ROUND_FLOOR))
def split(total,n):
    q,r=divmod(total,n)
    return [q+(i<r) for i in range(n)]
def write(out,name,rows):
    with (out/name).open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def build(c=None,m=None):
    c=json.loads(CONFIG.read_text()) if c is None else c
    m=json.loads((ROOT/c['map_source']).read_text()) if m is None else m
    with (ROOT/c['source']).open(newline='') as f:src=list(csv.DictReader(f))
    assert len(src)==178==len({(x['preset'],x['sector_id']) for x in src})
    assignment={x['hex_id']:x['sector_id'] for x in c['cells']}
    assert len(assignment)==len(c['cells'])==len(m['tiles'])
    assert set(assignment)=={t['id'] for t in m['tiles']}
    groups=collections.defaultdict(list)
    for k,s in assignment.items():groups[s].append(k)
    owners={t['id']:t['owner'] for t in m['tiles']}
    assert len(groups)==7
    assert set((p,s) for p in PRESETS for s in groups)<={(x['preset'],x['sector_id']) for x in src}
    sector_rows=[];tile_rows=[]
    # All 178 records are retained, including sectors not present on board.
    for row in src:
        p,s,f=row['preset'],row['sector_id'],row['owner']
        ids=sorted(groups.get(s,[]));n=len(ids)
        area=D(row['allocated_km2']);assert area>0
        assert all(owners[k]==f for k in ids)
        frac=D(c['nominal_hex_area_km2']*n)/area
        assert 0<=frac<=1, (p,s,frac)
        record={'preset':p,'sector_id':s,'source_owner':f,'source_area_km2':str(area),'mapped_hexes':n,'nominal_mapped_area_km2_GAMEPLAY':n*c['nominal_hex_area_km2'],'coverage_fraction_GAMEPLAY':str(frac),'source_grain_t_CONDITIONAL':row['step3K_grain_t'],'source_requisitionable_surplus':'UNKNOWN','source_field_comparator_NOT_RECRUIT_POOL':row['field_army_comparator']}
        trows=[{'preset':p,'sector_id':s,'hex_id':k,'initial_owner':f,'classification':'GAMEPLAY_ASSUMPTION'} for k in ids]
        def allocate(name,total):
            on=floor(D(total)*frac);off=total-on
            record.update({name+'_total':total,name+'_on_map':on,name+'_off_map':off})
            if n:
                for tr,v in zip(trows,split(on,n)):tr[name]=v
                assert sum(tr[name] for tr in trows)==on
            assert on+off==total
        for label,col in FISCAL.items():
            record['source_'+label+'_budget_tGVE_CONDITIONAL']=row[col]
            allocate(label+'_fiscal_tokens',floor(D(row[col])/D(c['fiscal_token_tGVE'])))
        gross=floor(D(row['step3K_grain_t'])*1000)
        allocate('gross_grain_kg_NOT_SUPPLY',gross)
        for rate in c['grain_access_pct_cases']:
            allocate('grain_access_'+str(rate)+'pct_kg_GAMEPLAY',gross*rate//100)
        sector_rows.append(record);tile_rows.extend(trows)
    assert len(tile_rows)==len(m['tiles'])*len(PRESETS)
    # Resource ledger grouped by source owner; no transfers from independent territory.
    faction_rows=[]
    with BUDGET.open(newline='') as f:br=list(csv.DictReader(f))
    for p in PRESETS:
        for fac in ('Gondor','Mordor','Independent'):
            rr=[x for x in sector_rows if x['preset']==p and x['source_owner']==fac]
            # Independent includes all unrelated Independent source sectors in total/off-map;
            # never treat them as one army or treasury. Report only mapped-sector subtotal for this label.
            if fac=='Independent':rr=[x for x in rr if x['mapped_hexes']]
            b=[x for x in br if x['preset']==p and x['phase_year']=='3429' and x['inclusion_mode']=='core' and x['faction']==fac]
            sp=int(b[0]['sp_scale_1000']) if b else None
            for rate in c['grain_access_pct_cases']:
                name='grain_access_'+str(rate)+'pct_kg_GAMEPLAY'
                for days in c['demand_days']:
                    # Demand uses the 0.85kg/person/day historical comparator carried in Step3Q.
                    # Scenario SP scale is a nominal equivalent, not historical persons deployed.
                    demand=floor(D(sp*c['nominal_people_per_sp']*days)*D(c['grain_kg_per_person_day'])) if sp is not None else None
                    on=sum(x[name+'_on_map'] for x in rr);off=sum(x[name+'_off_map'] for x in rr)
                    faction_rows.append({'preset':p,'faction':fac,'access_pct_GAMEPLAY':rate,'days_GAMEPLAY':days,'nominal_starting_sp':sp if sp is not None else '', 'grain_demand_kg_CONDITIONAL':demand if demand is not None else '', 'on_map_access_kg_GAMEPLAY':on,'off_map_access_kg_GAMEPLAY_NOT_DELIVERED':off,'on_map_shortfall_kg_GAMEPLAY':max(0,demand-on) if demand is not None else '', 'whole_faction_shortfall_kg_IF_ALL_DELIVERED':max(0,demand-on-off) if demand is not None else '', 'english_on_map_tokens':sum(x['english_fiscal_tokens_on_map'] for x in rr),'roman_on_map_tokens':sum(x['roman_fiscal_tokens_on_map'] for x in rr),'english_off_map_tokens':sum(x['english_fiscal_tokens_off_map'] for x in rr),'roman_off_map_tokens':sum(x['roman_fiscal_tokens_off_map'] for x in rr)})
    return c,m,sector_rows,tile_rows,faction_rows
def fiscal_replay(m,tiles,case):
    """Test only revenue posting. No stores, manpower or recruitment inferred."""
    d=json.loads(SETUP.read_text());d['forage'].update({t['id']:0 for t in m['tiles'] if t['id'] not in d['forage']})
    rr={t['hex_id']:t[case+'_fiscal_tokens'] for t in tiles if t['preset']=='Central'}
    cfg={'classification':'GAMEPLAY_ASSUMPTION','treasury':{'Gondor':0,'Mordor':0},'manpower':{'Gondor':0,'Mordor':0},'stockpiles':dict.fromkeys(rr,0),'revenue':rr,'seats':{'Gondor':'I2026-C121-R085','Mordor':'I2026-C136-R080'},'winter_rations':3,'siege_extra':1,'recruit_cost':1,'stockpile_cost':1}
    # Isolated revenue unit exercise, not actual winter upkeep. Prices unused.
    s=initialize(make_state(m,d),cfg)
    s.calendar=Calendar(3429,'winter',None,3)
    assert s.calendar.phase=='revenue'
    expected={f:sum(rr[t] for t in connected(s,f)) for f in s.controllers}
    n=revenue(s);assert n.treasury==expected
    assert n.manpower=={'Gondor':0,'Mordor':0} and sum(n.stockpiles.values())==0
    assert s.treasury=={'Gondor':0,'Mordor':0}
    # Simulate occupation of the single western approach to Osgiliath; disconnected income cannot post.
    s.control['I2026-C120-R085']='Mordor'
    n2=revenue(s)
    assert n2.treasury['Gondor']<n.treasury['Gondor']
    return {'unblocked':n.treasury,'western_bridge_approach_lost':n2.treasury,'neutral_tokens_not_posted':sum(rr[t['id']] for t in m['tiles'] if t['owner']=='Independent')}
def main(out):
    c,m,s,t,f=build()
    out.mkdir(parents=True,exist_ok=True)
    write(out,'sector_resource_ledger.csv',s);write(out,'hex_resource_ledger.csv',t);write(out,'faction_supply_sensitivity.csv',f)
    summary={'sectors':len(s),'hex_rows':len(t),'faction_cases':len(f),'central_90d_cases':[x for x in f if x['preset']=='Central' and x['days_GAMEPLAY']==90 and x['faction']!='Independent'],'fiscal_replay':{case:fiscal_replay(m,t,case) for case in FISCAL}}
    (out/'resource_summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('RESOURCE_SUMMARY',json.dumps(summary))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'generated/branching-resources');main(p.parse_args().out)
