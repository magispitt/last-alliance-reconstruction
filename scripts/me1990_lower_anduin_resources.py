"""Conserved 301-cell exercise with actual local-depot delivery from Pelargir.
All added GO04 allocations and transport assumptions are gameplay, not measured SA geography.
"""
import argparse,copy,json
from pathlib import Path
from collections import Counter
from build_me1990_lower_anduin import main as build_map
from me1990_mordor_resources import main as prior
from me1990_manoeuvre_resources import state
from me1990_branching_resources import build,write,ROOT
from me1990_banners import start_month
from me1990_physical_supply import deliver,subsist_physical,audit
from me1990_fiscal import audit as fiscal_audit
from test_me1990_physical_supply import A,path
from test_me1990_service import fund_all
from me1990_invasion_replay import orders,no_action
from me1990_winter_siege_replay import reject

PORT='I2026-C115-R095'

def main(out):
    out.mkdir(parents=True,exist_ok=True)
    prior(out/'prior')
    oldc=json.loads((out/'prior/resource_crosswalk_GAMEPLAY.json').read_text())
    oldm=json.loads((out/'prior/map/mordor_map_GAMEPLAY.json').read_text())
    _,_,oldrows,oldt,oldf=build(oldc,oldm)
    build_map(out/'map')
    m=json.loads((out/'map/lower_anduin_map_GAMEPLAY.json').read_text())
    geo=json.loads((out/'map/lower_anduin_summary.json').read_text())
    assert len(m['tiles'])==301 and len(m['routes'])==674
    assert m['tiles'][:252]==oldm['tiles'] and m['routes'][:576]==oldm['routes']
    c=copy.deepcopy(oldc)
    c['map_source']='generated map/lower_anduin_map_GAMEPLAY.json'
    c['allocation_rule']+=' All 49 newly admitted lower Anduin cells provisionally associated with GO04 Pelargir/Lebennin/lower Anduin; not measured boundary or land use.'
    assert not any(x['sector_id']=='GO04' for x in oldc['cells'])
    for t in m['tiles'][252:]:
        assert t['owner']=='Gondor'
        c['cells'].append({'hex_id':t['id'],'sector_id':'GO04','classification':'GAMEPLAY_ASSUMPTION','basis':'Lower Anduin western-bank exercise mask; exact sector overlap unknown'})
    c,m,rows,tiles,f=build(c,m)
    assert len(rows)==178 and len(tiles)==903 and len(f)==81
    assert c['cells'][:252]==oldc['cells']
    prev={(x['preset'],x['sector_id']):x for x in oldrows}
    fields=[k[:-6] for k in rows[0] if k.endswith('_total')]
    for x in rows:
        old=prev[x['preset'],x['sector_id']]
        for k in fields:
            assert x[k+'_total']==old[k+'_total']
            assert x[k+'_on_map']+x[k+'_off_map']==x[k+'_total']
            delta=x[k+'_on_map']-old[k+'_on_map']
            assert delta==old[k+'_off_map']-x[k+'_off_map']>=0
            if x['sector_id']!='GO04':assert delta==0
        if x['sector_id']=='GO04':
            assert x['mapped_hexes']==49 and x['nominal_mapped_area_km2_GAMEPLAY']==15827
            assert x['grain_access_1pct_kg_GAMEPLAY_on_map']==1709315
            assert x['roman_fiscal_tokens_on_map']==274
    s=state(m,rows,tiles);old=state(oldm,oldrows,oldt)
    assert s.treasury==old.treasury and audit(s)['initial_kg']==audit(old)['initial_kg']
    s=start_month(s,{'Good':6,'Evil':1})
    route=list(reversed(geo['port_route']['path']))
    crossing=frozenset(geo['trial_tributary_crossing'])
    assert route[0]==PORT and route[-1]==A
    assert crossing in [frozenset((a,b)) for a,b in zip(route,route[1:])]
    stock=s.physical_supply['stores'][PORT]
    assert stock>=1000
    n=deliver(s,'Good','Gondor',PORT,route,1000)
    assert n.physical_supply['stores'][PORT]==stock-1000
    assert n.physical_supply['stores'][A]==s.physical_supply['stores'][A]+1000
    assert not n.physical_supply['used_entries'] and audit(n)==audit(s)
    assert len(n.physical_supply['used_edges'])==len(route)-1
    cut=copy.deepcopy(s)
    del cut.routes[crossing]
    reject(cut,deliver,'Good','Gondor',PORT,route,1000)
    try:path(cut,PORT,A)
    except ValueError:pass
    else:raise AssertionError('Port unexpectedly connected after tributary cut')
    demand=sum(b.strength for b in n.banners.values() if b.faction=='Gondor' and b.tile==A)*850*30
    assert demand==306000
    need=demand-n.physical_supply['stores'][A]
    supplied=1000;transactions=1
    for src in [PORT]+sorted(x['hex_id'] for x in tiles if x['preset']=='Central' and x['sector_id']=='GO04' and x['hex_id']!=PORT):
        if need<=0:break
        kg=min(need,n.physical_supply['stores'][src])
        if kg:
            n=deliver(n,'Good','Gondor',src,route if src==PORT else path(n,src,A),kg)
            need-=kg;supplied+=kg;transactions+=1
    assert need<=0 and not n.physical_supply['used_entries']
    assert n.physical_supply['stores'][A]==demand
    assert audit(n)==audit(s)
    n=fund_all(n,'Good');n=subsist_physical(n,'Good');n=orders(n,'Good');n=no_action(n,'Good')
    n=fund_all(n,'Evil');n=subsist_physical(n,'Evil');n=orders(n,'Evil');n=no_action(n,'Evil')
    assert n.calendar.month==2 and audit(n)['consumed_kg']==714000
    assert {f:v['maintenance'] for f,v in fiscal_audit(n).items()}=={'Gondor':116,'Mordor':44}
    summary={'cells_by_sector':dict(Counter(x['sector_id'] for x in c['cells'])),'port_delivery':{'source':PORT,'initial_port_stock_kg':stock,'path':route,'cut_rejects_delivery':True,'kg_from_GO04_depots_for_minas_anor':supplied,'transactions':transactions,'demand_kg':demand},'month_one':{'grain':audit(n),'fiscal':fiscal_audit(n)},'central_comparison':[{'board':name,**x} for name,rr in [('252',oldf),('301',f)] for x in rr if x['preset']=='Central' and x['access_pct_GAMEPLAY']==1 and x['days_GAMEPLAY']==90 and x['faction']!='Independent'],'GO04':[x for x in rows if x['sector_id']=='GO04']}
    for name,rr in [('sector_resource_ledger.csv',rows),('hex_resource_ledger.csv',tiles),('faction_supply_sensitivity.csv',f)]:write(out,name,rr)
    (out/'resource_crosswalk_GAMEPLAY.json').write_text(json.dumps(c,indent=2)+'\n')
    (out/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('LOWER_ANDUIN_RESOURCES',json.dumps(summary))

if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('--out',type=Path,default=ROOT/'generated/lower-anduin-resources')
    main(a.parse_args().out)
