"""Four-turn fictional campaign regression: prepared Northmen march to Gundabad.
Trial fords and stock markets; no claim of historical logistics or opening control.
"""
import argparse,json
from pathlib import Path
import campaign_session as session

def run(d):
    s=json.loads((d/'trial_connected_state.json').read_text());policies=json.loads((d/'full_opening/opening_orders.json').read_text());k='EVS-Northmen-01';a=s['armies'][k];f=a['faction'];target=json.loads((d/'route_review.json').read_text())['targets']['Gundabad'];p,mp=session.tools.shortest(s,f,a['home'],target,kind='transit',metric='movement');assert p and len(p)==16 and mp==38
    origin=next(x for x,v in s['depots'].items() if v['hex']==p[0] and v['owner']==f);dest=next(x for x,v in s['depots'].items() if v['hex']==target)
    def cmd(action,**args):return dict(action=action,args=args)
    steps=[policies+[cmd('found_depot',faction=f,depot='trial-relay-1',hex_id=p[5],modules=1),cmd('found_depot',faction=f,depot='trial-relay-2',hex_id=p[10],modules=1),cmd('procure',f=f,d=origin,q=104400)],
           [cmd('procure',f=f,d=origin,q=43400),cmd('dispatch',f=f,src=origin,dst='trial-relay-1',q=75000,path=p[:6]),cmd('dispatch',f=f,src=origin,dst='trial-relay-2',q=75000,path=p[:11]),cmd('dispatch',f=f,src=origin,dst=dest,q=40000,path=p)],
           [cmd('muster',k=k)], [cmd('standing_march',k=k,destination=target)]]
    history=[];start_cash=s['factions'][f]['cash']
    for i,orders in enumerate(steps):
        s=session.step(s,orders);a=s['armies'][k];session.audit(s);assert s['phase']=='closed';assert a['consumed']==a['required'];assert session.core.count(a)==3480
        history.append(dict(turn=i+1,month=s['month'],location=a['hex'],status=a['status'],required=a['required'],consumed=a['consumed'],stock={k:s['depots'][k]['stock'] for k in (origin,'trial-relay-1','trial-relay-2',dest) if k in s['depots']},in_transit=sum(x['q'] for x in s['shipments']),cash=s['factions'][f]['cash']))
    assert a['hex']==target
    report=dict(classification='FICTIONAL TABLETOP TRIAL: market and ford assumptions, not historical feasibility',army=k,models=3480,path=p,nominal_miles=180,movement_points=int(mp),turns=history,expense=start_cash-s['factions'][f]['cash'],consumed=s['ledger']['consumed'],procured=s['ledger']['procured'])
    (d/'expedition_report.json').write_text(json.dumps(report,indent=2)+'\n');(d/'expedition_after.json').write_text(json.dumps(s,separators=(',',':'))+'\n');print(json.dumps(report,indent=2))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--dir',type=Path,default=Path(__file__).resolve().parent);run(p.parse_args().dir)
