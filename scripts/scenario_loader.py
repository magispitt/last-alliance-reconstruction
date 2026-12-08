"""Build a runnable campaign from the verified roster catalogue and explicit setup.
No inferred ownership, depots, markets, alliances, legal paths, or initial deployments.
"""
import argparse
import copy
import json
from pathlib import Path
try:
    import campaign_alpha as core
except ModuleNotFoundError:
    import campaign as core

check=core.check


def build(catalog, setup, geometry=None):
    w=next((w for w in catalog['wars'] if w['id']==setup['war']),None)
    check(w is not None,'Unknown campaign ID')
    source_f={r['faction']:r for r in w['factions']}
    source_a={r['id']:r for r in w['columns']}
    check(len(source_a)==len(w['columns']),'Duplicate column ID')
    placements=setup['placements']; selected=setup['factions']
    check(set(placements)<=set(source_a) and set(selected)<=set(source_f),'Unknown roster or faction')
    s=dict(schema_version=1,year=setup['year'],month=setup['month'],phase='closed',rates={},hexes=copy.deepcopy(setup['hexes']),edges=copy.deepcopy(setup['edges']),factions={},depots=copy.deepcopy(setup['depots']),armies={},shipments=[],battles=[],ledger={'procured':0,'consumed':0},source_war=w['id'],excluded_columns=sorted(set(source_a)-set(placements)),unplaced_models=sum(source_a[k]['models'] for k in set(source_a)-set(placements)))
    if geometry is not None:
        ids={x['id'] for x in geometry['hexes']}; edges={core.edge(*p) for p in geometry['geometric_contacts']}
        check(set(s['hexes'])<=ids and set(s['edges'])<=edges,'Setup does not match registered geometry')
    for f,record in selected.items():
        entry=copy.deepcopy(record)
        income=entry.get('income',source_f[f]['annual_income'])
        check(core.integer(income) and core.integer(entry.get('cash')),'Explicit treasury/unknown income required: '+f)
        entry['income']=income
        for k in ('enemies','transit','supply'):
            check(set(entry.get(k,[]))<=set(selected),'Unknown diplomatic party: '+f)
        s['factions'][f]=entry
    for h,row in s['hexes'].items():
        check(row.get('controller') in selected or row.get('controller') is None,'Unknown controller: '+h)
    for k,p in placements.items():
        r=source_a[k]; f=r['faction']
        check(f in selected,'Missing faction for '+k)
        status=p.get('status','inactive')
        check(status in ('active','inactive'),'Opening status must be active or inactive')
        check(p['home'] in s['hexes'] and p['hex'] in s['hexes'],'Unregistered placement: '+k)
        check(s['hexes'][p['home']]['controller']==f,'Home must be controlled by faction: '+k)
        check(status!='inactive' or p['hex']==p['home'],'Inactive army must be at home')
        check(not r.get('off_map_delayed') or p.get('allow_delayed') is True,'Delayed relief requires explicit arrival authorization')
        check(not r.get('conditional') or p.get('allow_conditional') is True,'Conditional force requires explicit authorization')
        units={}; rates={}; issues=[]
        for profile,n in r['units'].items():
            rate=r['food_rates'][profile]
            if profile=='mum' and rate is not None and abs(rate-163/14)<1e-8:
                check(n%14==0,'Partial Mumak group requires explicit configuration')
                units['mum:animal']=n//14; units['mum:crew']=13*n//14; rates.update({'mum:animal':150,'mum:crew':1})
            else:
                units[profile]=n
                override=p.get('rate_overrides',{}).get(profile,rate)
                if not core.integer(override):
                    issues.append('Unknown or noninteger food rate: '+profile)
                    rates[profile]=None
                else: rates[profile]=override
        if r.get('engines',0):
            # Crew numbers absent in the source inventory. Do not create new models.
            issues.append('Unknown engine crews; separate referee accounting required')
        if any(r['food_rates'][x]==0 for x in r['units']) and not p.get('local_subsistence_confirmed'):
            issues.append('Zero transported-food rate requires local subsistence confirmation')
        check(status!='active' or not issues,'; '.join(issues)+' in '+k)
        prefix=f+'/'
        for name,rate in rates.items():
            key=prefix+name
            check(key not in s['rates'] or s['rates'][key]==rate,'Inconsistent profile rate: '+key)
            s['rates'][key]=rate
        a=dict(faction=f,hex=p['hex'],home=p['home'],move=r['move'],units={prefix+x:n for x,n in units.items()},status=status,baggage=0,lost={},captured={},efficiency=100,zero=0,engines=r['engines'],engine_profiles=copy.deepcopy(r['engine_profiles']),heroes=[prefix+x for x in r['heroes']],hosts=r['hosts'],setup_issues=issues)
        check(core.count(a)==r['models'],'Model reconciliation failure '+k)
        s['armies'][k]=a
    core.validate(s)
    return s


def selftest():
    cat={'wars':[{'id':'X','factions':[{'faction':'A','annual_income':100000}], 'columns':[{'id':'X1','faction':'A','models':14,'engines':0,'move':6,'units':{'mum':14},'engine_profiles':{},'heroes':[],'hosts':[],'food_rates':{'mum':163/14}}]}]}
    setup={'war':'X','year':1693,'month':3,'hexes':{'h':{'controller':'A'}},'edges':{},'factions':{'A':{'cash':100000}},'depots':{},'placements':{'X1':{'home':'h','hex':'h','status':'active'}}}
    s=build(cat,setup); assert core.count(s['armies']['X1'])==14 and core.demand(s,s['armies']['X1'])==163
    cat['wars'][0]['columns'][0]['food_rates']['mum']=None
    try: build(cat,setup)
    except ValueError: pass
    else: raise AssertionError('Unknown active rate accepted')
    setup['placements']['X1']['status']='inactive'; s=build(cat,setup); assert s['armies']['X1']['setup_issues']
    setup['placements']={}; s=build(cat,setup); assert s['excluded_columns']==['X1'] and s['unplaced_models']==14
    print('PASS scenario loader: exact composite food, unknown-rate rejection, omitted-roster audit')


def main():
    p=argparse.ArgumentParser(); p.add_argument('command',choices=['build','selftest']); p.add_argument('--catalog',type=Path); p.add_argument('--setup',type=Path); p.add_argument('--geometry',type=Path); p.add_argument('--out',type=Path); a=p.parse_args()
    if a.command=='selftest': selftest(); return
    check(a.catalog and a.setup and a.out,'--catalog, --setup and --out required')
    s=build(json.loads(a.catalog.read_text()),json.loads(a.setup.read_text()),json.loads(a.geometry.read_text()) if a.geometry else None)
    a.out.write_text(json.dumps(s,indent=2)+'\n')

if __name__=='__main__': main()
