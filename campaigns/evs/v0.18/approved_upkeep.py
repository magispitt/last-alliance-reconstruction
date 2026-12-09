"""Owner-approved EVS campaign upkeep, 2026-12-08. Crew food is additional
ration accounting, not new combat models in the frozen roster inventory."""
import json
from pathlib import Path
RATES={'brood':4,'bats':1,'sauron':0,'balrog':0}
CREW_PER_ENGINE=3

def apply_opening(s,orders,prepared_tutorial=False):
    """Upgrade untouched opening scenarios only; never rewrite a played save."""
    if s.get('upkeep_revision')==1:return s
    assert s['phase']=='closed'
    if prepared_tutorial:
        assert all(a['status']=='inactive' for a in s['armies'].values() if a.get('setup_issues'))
    else:
        assert not s.get('conservation') and not s['ledger']['consumed'] and not s['ledger']['procured']
    old={k:30*(sum(n*(s['rates'].get(p) or 0) for p,n in a['units'].items())+a.get('engine_food',0)) for k,a in s['armies'].items()}
    for p in s['rates']:
        if p.rsplit('/',1)[-1] in RATES:s['rates'][p]=RATES[p.rsplit('/',1)[-1]]
    for a in s['armies'].values():
        a['engine_food']=CREW_PER_ENGINE*a.get('engines',0)
        a['setup_issues']=[x for x in a.get('setup_issues',[]) if not (x=='Unknown engine crews; separate referee accounting required' or x.startswith('Unknown or noninteger food rate: ') and x.rsplit(': ',1)[-1] in RATES or x=='Zero transported-food rate requires local subsistence confirmation' and all(s['rates'][p]!=0 or p.rsplit('/',1)[-1] in ('balrog','sauron') for p,n in a['units'].items() if n))]
        assert not a['setup_issues'],a['setup_issues']
    new={k:30*(sum(n*s['rates'][p] for p,n in a['units'].items())+a['engine_food']) for k,a in s['armies'].items()}
    adjustments=[]
    for o in orders:
        if o['action']!='supply_policy':continue
        p=o['args'];d=s['depots'][p['depot']];delta=sum(new[k]-old[k] for k in p['armies'])
        if not delta:continue
        need=sum(new[k] for k in p['armies']);d['market']+=delta
        if 'market_left' in d:d['market_left']+=delta
        extra=max(0,(need+99999)//100000-d['modules']);cost=15000*extra
        assert s['factions'][d['owner']]['cash']>=cost
        d['modules']+=extra;s['factions'][d['owner']]['cash']-=cost
        adjustments.append(dict(depot=p['depot'],monthly_market_increase=delta,additional_opening_modules=extra,treasury_cost=cost))
    for r in s.get('reserve_rosters',{}).values():
        r['food_rates'].update({p:RATES[p] for p in r['food_rates'] if p in RATES});r['engine_food']=CREW_PER_ENGINE*r['engines']
    s['upkeep_revision']=1;s['upkeep_adjustments']=adjustments
    s.setdefault('scenario_notes',[]).append('Approved exceptional rates and three ration-consuming crew per siege engine; trial opening markets adjusted, any added depot module paid from existing treasury. No new combat models or food granted.')
    return s

def main():
    root=Path(__file__).resolve().parent; orders=json.loads((root/'full_opening/opening_orders.json').read_text());
    for name in ('full_opening/opening_state.json','trial_connected_state.json','full_campaign_state.json','practice_ready.json'):
        p=root/name;s=apply_opening(json.loads(p.read_text()),orders,prepared_tutorial=name=='practice_ready.json');p.write_text(json.dumps(s,separators=(',',':'))+'\n');print(name,s['upkeep_adjustments'])
if __name__=='__main__':main()
