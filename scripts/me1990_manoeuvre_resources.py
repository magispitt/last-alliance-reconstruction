"""Expanded manoeuvre board accounting; no change to frozen sector totals."""
import argparse,json,copy
from pathlib import Path
from collections import Counter
from build_me1990_manoeuvre import build as build_map
from me1990_branching_resources import build,write,ROOT,SETUP,FISCAL
from me1990_banners import make_state,start_month
from me1990_physical_supply import initialize_supply,deliver,subsist_physical,audit
from me1990_fiscal import initialize_fiscal,audit as fiscal_audit
from me1990_winter import initialize,connected
from test_me1990_physical_supply import A,B,C,I,M,F,path
from test_me1990_fiscal import policies
from test_me1990_service import fund_all
from me1990_invasion_replay import orders,no_action
from me1990_winter_siege_replay import reject
J='I2026-C123-R085'
def expanded(out):
    build_map(out/'map')
    m=json.loads((out/'map/manoeuvre_map_GAMEPLAY.json').read_text())
    oldc,oldm,oldrows,oldt,oldf=build()
    c=copy.deepcopy(oldc);c['map_source']='generated map/manoeuvre_map_GAMEPLAY.json'
    c['allocation_rule']+=' Added cells: west bank Anorien GO02; east bank columns <=122 Anduin heart GO01 except C122-R081 assigned Ithilien GO03 to fit source area, remaining Ithilien GO03. Approximate exercise partition, not measured polygons.'
    for t in m['tiles'][47:]:
        sector='GO02' if t['bank_GAMEPLAY']=='west' else 'GO01' if t['column']<=122 and t['id']!='I2026-C122-R081' else 'GO03'
        c['cells'].append({'hex_id':t['id'],'sector_id':sector,'classification':'GAMEPLAY_ASSUMPTION','basis':'Provisional bank/column association with source sector description, no measured overlap'})
    print('SECTOR_COUNTS',dict(Counter(x['sector_id'] for x in c['cells'])))
    c,m,rows,tiles,f=build(c,m)
    assert len(rows)==178 and len(tiles)==267 and len(f)==81
    old={ (x['preset'],x['sector_id']):x for x in oldrows}
    fields=[k[:-6] for k in rows[0] if k.endswith('_total')]
    for x in rows:
        prev=old[x['preset'],x['sector_id']]
        for k in fields:
            assert x[k+'_total']==prev[k+'_total']
            assert x[k+'_on_map']+x[k+'_off_map']==x[k+'_total']
            assert x[k+'_on_map']-prev[k+'_on_map']==prev[k+'_off_map']-x[k+'_off_map']>=0
    assert c['cells'][:47]==oldc['cells']
    return c,m,rows,tiles,f,(oldm,oldrows,oldt,oldf)
def state(m,rows,tiles):
    d=json.loads(SETUP.read_text());d['forage'].update({t['id']:0 for t in m['tiles'] if t['id'] not in d['forage']})
    s=make_state(m,d)
    rr=[x for x in rows if x['preset']=='Central' and x['source_owner'] in s.controllers]
    tt=[x for x in tiles if x['preset']=='Central']
    reserves={x['sector_id']:{'owner':x['source_owner'],'kg':x['grain_access_1pct_kg_GAMEPLAY_off_map']} for x in rr}
    stores={x['hex_id']:x['grain_access_1pct_kg_GAMEPLAY'] if x['initial_owner'] in s.controllers else 0 for x in tt}
    s=initialize_supply(s,reserves,stores,{'classification':'GAMEPLAY_ASSUMPTION','kg_per_sp_day':850,'month_days':30,'winter_days':185,'edge_capacity_kg':600000,'entry_capacity_kg':1000000,'entries':{'Gondor':C,'Mordor':M}})
    s=initialize(s,{'classification':'GAMEPLAY_ASSUMPTION','treasury':dict.fromkeys(s.controllers,0),'manpower':dict.fromkeys(s.controllers,0),'stockpiles':dict.fromkeys(s.control,0),'revenue':{x['hex_id']:x['roman_fiscal_tokens'] for x in tt},'seats':{'Gondor':C,'Mordor':M},'winter_rations':3,'siege_extra':1,'recruit_cost':10,'stockpile_cost':1})
    pol,_=policies()
    rate={x['faction']:x['annual_rate'] for x in pol if x['preset']=='Central' and x['case']=='roman'}
    off={f:sum(x['roman_fiscal_tokens_off_map'] for x in rr if x['source_owner']==f) for f in s.controllers}
    return initialize_fiscal(s,{'classification':'GAMEPLAY_ASSUMPTION','case':'roman','offmap_tokens':off,'offmap_release_pct':dict.fromkeys(s.controllers,100),'annual_token_cost_per_sp':rate})
def tests(s,old):
    assert s.treasury==old.treasury
    assert audit(s)['initial_kg']==audit(old)['initial_kg']
    def blocked(x,t):
        n=copy.deepcopy(x);n.control[t]='Mordor'
        return n
    def income(x):
        return sum(x.economy['revenue'][t] for t in connected(x,'Gondor'))
    summary={}
    for name,x in [('old',old),('expanded',s)]:
        j=blocked(x,J);b=blocked(x,B)
        summary[name]={'connected_income':income(x),'junction_lost_income':income(j),'bridge_lost_income':income(b),'ithil_connected_after_junction_loss':I in connected(j,'Gondor'),'anor_connected_after_bridge_loss':A in connected(b,'Gondor')}
        assert A not in connected(b,'Gondor')
    assert I not in connected(blocked(old,J),'Gondor') and I in connected(blocked(s,J),'Gondor')
    old=start_month(blocked(old,J),{'Good':6,'Evil':1})
    reject(old,deliver,'Good','Gondor','GO04',[C,'I2026-C122-R085',J,'I2026-C124-R084','I2026-C125-R084',I],1000)
    n=start_month(blocked(s,J),{'Good':6,'Evil':1})
    route=path(n,C,I);assert J not in route
    n=deliver(n,'Good','Gondor','GO04',route,1000)
    summary['bypass_delivery']={'path':route,'kg':1000}
    # Unblocked opening month uses original forces and same total resource envelope.
    n=start_month(s,{'Good':6,'Evil':1})
    for actor in ('Good','Evil'):
        n=fund_all(n,actor);n=subsist_physical(n,actor);n=orders(n,actor);n=no_action(n,actor)
    assert n.calendar.month==2 and audit(n)['consumed_kg']==714000
    assert {f:v['maintenance'] for f,v in fiscal_audit(n).items()}=={'Gondor':116,'Mordor':44}
    summary['month_one']={'grain':audit(n),'fiscal':fiscal_audit(n)}
    return summary
def main(out):
    out.mkdir(parents=True,exist_ok=True)
    c,m,rows,tiles,f,prior=expanded(out)
    oldm,oldrows,oldt,oldf=prior
    summary=tests(state(m,rows,tiles),state(oldm,oldrows,oldt))
    summary['cells_by_sector']=dict(Counter(x['sector_id'] for x in c['cells']))
    summary['central_comparison']=[{'board':name,**x} for name,rr in [('47',oldf),('89',f)] for x in rr if x['preset']=='Central' and x['access_pct_GAMEPLAY']==1 and x['days_GAMEPLAY']==90 and x['faction']!='Independent']
    for name,rr in [('sector_resource_ledger.csv',rows),('hex_resource_ledger.csv',tiles),('faction_supply_sensitivity.csv',f)]:write(out,name,rr)
    (out/'resource_crosswalk_GAMEPLAY.json').write_text(json.dumps(c,indent=2)+'\n')
    (out/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('EXPANDED_RESOURCES',json.dumps(summary))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--out',type=Path,default=ROOT/'generated/manoeuvre-resources');main(a.parse_args().out)
