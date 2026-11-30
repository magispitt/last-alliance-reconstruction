"""Conserved 252-cell economic exercise and actual local-depot delivery from Nurn."""
import argparse,json,copy
from pathlib import Path
from collections import Counter
from build_me1990_mordor import main as build_map
from me1990_manoeuvre_resources import expanded,state
from me1990_branching_resources import build,write,ROOT
from me1990_banners import start_month
from me1990_physical_supply import deliver,subsist_physical,audit
from me1990_fiscal import audit as fiscal_audit
from me1990_winter import connected
from test_me1990_physical_supply import C,M,F,path
from test_me1990_service import fund_all
from me1990_invasion_replay import orders,no_action
from me1990_winter_siege_replay import reject
N='I2026-C144-R094'
def main(out):
    out.mkdir(parents=True,exist_ok=True)
    build_map(out/'map')
    m=json.loads((out/'map/mordor_map_GAMEPLAY.json').read_text())
    oldc,oldm,oldrows,oldt,oldf,_=expanded(out/'prior')
    c=copy.deepcopy(oldc);c['map_source']='generated map/mordor_map_GAMEPLAY.json'
    c['allocation_rule']+=' Mordor interior: additional rows <=87 Gorgoroth MO01, rows >=88 southern transition/Nurn MO05. Provisional latitude partition, not measured polygon or historical production.'
    for t in m['tiles'][89:]:
        sector='MO01' if t['visible_row']<=87 else 'MO05'
        c['cells'].append({'hex_id':t['id'],'sector_id':sector,'classification':'GAMEPLAY_ASSUMPTION','basis':'Provisional plateau/basin row partition; exact source boundaries unknown'})
    print('MORDOR_SECTOR_COUNTS',dict(Counter(x['sector_id'] for x in c['cells'])))
    c,m,rows,tiles,f=build(c,m)
    assert len(rows)==178 and len(tiles)==756 and len(f)==81
    assert c['cells'][:89]==oldc['cells']
    prev={(x['preset'],x['sector_id']):x for x in oldrows}
    fields=[k[:-6] for k in rows[0] if k.endswith('_total')]
    for x in rows:
        old=prev[x['preset'],x['sector_id']]
        for k in fields:
            assert x[k+'_total']==old[k+'_total']
            assert x[k+'_on_map']-old[k+'_on_map']==old[k+'_off_map']-x[k+'_off_map']>=0
    s=state(m,rows,tiles);old=state(oldm,oldrows,oldt)
    assert s.treasury==old.treasury and audit(s)['initial_kg']==audit(old)['initial_kg']
    s=start_month(s,{'Good':1,'Evil':6})
    stock=s.physical_supply['stores'][N];assert stock>=1000
    route=path(s,N,M);assert len(route)==19
    # Explicit local production stock, not off-map entry at fortress.
    n=deliver(s,'Evil','Mordor',N,route,1000)
    assert n.physical_supply['stores'][N]==stock-1000
    assert n.physical_supply['stores'][M]==s.physical_supply['stores'][M]+1000
    assert not n.physical_supply['used_entries']
    assert all(v==1000 for v in n.physical_supply['used_edges'].values()) and len(n.physical_supply['used_edges'])==18
    assert audit(n)==audit(s)
    blocked=copy.deepcopy(s);blocked.control[route[1]]='Gondor'
    reject(blocked,deliver,'Evil','Mordor',N,route,1000)
    alt=path(blocked,N,M)
    assert route[1] not in alt
    altstate=deliver(blocked,'Evil','Mordor',N,alt,1000);assert audit(altstate)==audit(blocked)
    # All mapped Nurn stores can be collected separately, subject to shared edge caps.
    sources=sorted(x['hex_id'] for x in tiles if x['preset']=='Central' and x['sector_id']=='MO05')
    need=51000-n.physical_supply['stores'][M]
    supplied=1000;deliveries=1
    for src in sources:
        if need<=0:break
        kg=min(need,n.physical_supply['stores'][src])
        if kg:
            n=deliver(n,'Evil','Mordor',src,path(n,src,M),kg)
            need-=kg;supplied+=kg;deliveries+=1
    assert need<=0
    # Other Mordor banner and Gondor use existing normal funding.
    n=fund_all(n,'Evil');n=subsist_physical(n,'Evil');n=orders(n,'Evil');n=no_action(n,'Evil')
    n=fund_all(n,'Good');n=subsist_physical(n,'Good');n=orders(n,'Good');n=no_action(n,'Good')
    assert n.calendar.month==2 and audit(n)['consumed_kg']==714000
    assert {f:v['maintenance'] for f,v in fiscal_audit(n).items()}=={'Gondor':116,'Mordor':44}
    summary={'cells_by_sector':dict(Counter(x['sector_id'] for x in c['cells'])),'southern_delivery':{'source':N,'source_stock_kg':stock,'route':route,'alternate_after_first_neighbor_occupied':alt,'kg_from_nurn_for_barad_dur':supplied,'transactions':deliveries},'month_one':{'grain':audit(n),'fiscal':fiscal_audit(n)},'central_comparison':[{'board':name,**x} for name,rr in [('89',oldf),('252',f)] for x in rr if x['preset']=='Central' and x['access_pct_GAMEPLAY']==1 and x['days_GAMEPLAY']==90 and x['faction']!='Independent'],'central_mordor_sectors':[x for x in rows if x['preset']=='Central' and x['source_owner']=='Mordor']}
    for name,rr in [('sector_resource_ledger.csv',rows),('hex_resource_ledger.csv',tiles),('faction_supply_sensitivity.csv',f)]:write(out,name,rr)
    (out/'resource_crosswalk_GAMEPLAY.json').write_text(json.dumps(c,indent=2)+'\n')
    (out/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('MORDOR_RESOURCES',json.dumps(summary))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--out',type=Path,default=ROOT/'generated/mordor-resources');main(a.parse_args().out)
