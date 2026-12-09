"""Whole-board opening and optional referee decisions: regression tests, not historical validation."""
import json,copy,time
from pathlib import Path
import campaign_session as session
core=session.core
ROOT=Path(__file__).resolve().parent
def cmd(action,**args): return dict(action=action,args=args)
def run():
 s=json.loads((ROOT/'full_campaign_state.json').read_text());p=json.loads((ROOT/'full_opening/opening_orders.json').read_text()); assert len(s['armies'])==80 and len(s['reserve_rosters'])==7
 assert sum(core.count(a) for a in s['armies'].values())==493559
 assert all(not a['setup_issues'] and a['engine_food']==3*a['engines'] for a in s['armies'].values())
 assert sum(a['engine_food'] for a in s['armies'].values())==2385
 assert sum(r['models'] for r in s['reserve_rosters'].values())==8954
 snapshot=session.audit(s);assert sum(sum(v.values()) for v in snapshot['models'].values())==502513
 # A full opening with simultaneous activation of all ordinary columns; all home policies applied.
 orders=p+[cmd('muster',k=k) for k,a in s['armies'].items() if not a.get('setup_issues')]
 before=copy.deepcopy(s);start=time.monotonic();r=session.step(s,orders); assert s==before
 assert r['phase']=='closed' and len([a for a in r['armies'].values() if a['status']=='active'])==80
 assert all(a['required']==a['consumed'] for a in r['armies'].values()); assert session.audit(r)==snapshot
 print('PASS full opening all ordinary columns:',sum(core.count(a) for a in r['armies'].values() if a['status']=='active'),'active models; monthly provision coverage 100%;',round(time.monotonic()-start,2),'s',flush=True)
 # Confirm bounded activation of existing reserve. Select local subsistence trial unit.
 t=copy.deepcopy(s); home=next(a['home'] for a in t['armies'].values() if a['faction']=='Greenwood');k='EVS-Fangorn Ents'
 r=session.step(t,p+[cmd('release_reserve',k=k,sponsor='Greenwood',hex_id=home,confirm_zero=True,reason='Explicit fictional trial arrival')]);assert k in r['armies'] and k not in r['reserve_rosters'] and session.audit(r)==snapshot
 print('PASS release exact reserve, no new cash or duplicate models',flush=True)
 # Delayed relief automatically incurs three crew rations per engine.
 t=copy.deepcopy(s); core.begin(t); k='EVS-Numenorean-relief-expedition-01'; home=next(a['home'] for a in t['armies'].values() if a['faction']=='Mainland Numenoreans');session.apply(t,cmd('release_reserve',k=k,sponsor='Mainland Numenoreans',hex_id=home,reason='Test-only reserve arrival'));assert t['armies'][k]['engine_food']==1188 and core.demand(t,t['armies'][k])==8545+1188;assert session.audit(t)==snapshot
 print('PASS delayed relief automatic 1,188 daily crew rations',flush=True)
 # Upkeep adjudication: explicit extra provision expense, no free additional troops.
 t=copy.deepcopy(s); k='EVS-Iron-Hills-01'; a=t['armies'][k];core.begin(t);session.apply(t,cmd('configure_upkeep',k=k,rates={},engine_food=72,reason='Confirm approved crew rations'));assert not a['setup_issues'] and core.demand(t,a)==sum(n*t['rates'][p] for p,n in a['units'].items())+72
 assert session.audit(t)==snapshot
 # Route approval only registered review links.
 link=next(iter(t['review_links']));a,b=link.split('|');session.apply(t,cmd('referee_route',a=a,b=b,mp=6,days=3,winter=.25,reason='Test-only pass'));assert link in t['edges'];core.validate(t)
 print('PASS explicit crew cost, route adjudication, model conservation',flush=True)
 v=session.step(s,[cmd('campaign_verdict',result='Negotiated peace',reason='Test referee agreement')]);assert v['campaign_verdict']['result']=='Negotiated peace';assert len(session.preview(s,12,[cmd('campaign_verdict',result='Negotiated peace',reason='Test')]))==1
 print('PASS explicit campaign ending',flush=True)
if __name__=='__main__':run()
