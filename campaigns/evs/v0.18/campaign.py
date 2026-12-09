"""Setting-independent campaign core v0.1. Python 3.10+, standard library only.
Integer SP and profile counts; 30-day turns; explicit legal hex edges.
This is a referee-controlled prototype, not the complete EVS ruleset.
"""
import argparse
import copy
import heapq
import json
import math
from fractions import Fraction as F
from pathlib import Path

MODULE, DAYS = 100_000, 30

def check(ok, msg):
    if not ok:
        raise ValueError(msg)

def integer(x):
    return type(x) is int and x >= 0

def edge(a, b):
    return '|'.join(sorted((a, b)))

def count(a):
    return sum(a['units'].values())

def demand(s, a):
    rates = s['rates']
    check(all(k in rates and integer(rates[k]) for k, n in a['units'].items() if n), 'Unknown provision rate')
    return sum(n * rates.get(k, 0) for k, n in a['units'].items() if n) + a.get('engine_food',0)

def access(s, f, owner, kind):
    return (owner is None and s.get('open_unassigned_land',False) and kind in ('transit','supply')) or owner == f or owner in s['factions'][f].get(kind, [])

def hostile(s, a, b):
    return b in s['factions'][a].get('enemies', []) or a in s['factions'][b].get('enemies', [])

def route(s, path, f, kind, invasion=False, allow_origin=False):
    check(len(path) > 0 and all(x in s['hexes'] for x in path), 'Unknown hex')
    for h in path[1:] if allow_origin else path:
        owner = s['hexes'][h]['controller']
        check(access(s, f, owner, kind) or (invasion and owner in s['factions'] and hostile(s, f, owner)), 'Access denied: '+h)
    for a, b in zip(path, path[1:]):
        check(edge(a,b) in s['edges'] and factor(s,a,b)>0, 'Closed or unverified edge')
        check(kind!='supply' or f not in s['edges'][edge(a,b)].get('blocked_for',[]), 'Supply interdicted: '+edge(a,b))
        if kind=='supply':
            for fort_id, investment in s.get('fort_blockades',{}).items():
                if edge(a,b) not in investment['edges']: continue
                h=investment['hex']; owner=s['hexes'][h]['controller']
                present=any(x and x['status']=='active' and count(x)>0 and hostile(s,x['faction'],owner) and (x['hex']==h or edge(x['hex'],h) in s['edges']) for x in (s['armies'].get(k) for k in investment['besiegers']))
                check(not present,'Fortress blockade: '+fort_id)

def edge_field(s,a,b,key):
    e=s['edges'][edge(a,b)]
    return e.get('directions',{}).get(a+'>'+b,{}).get(key,e[key])

def factor(s, a, b):
    return F(str(edge_field(s,a,b,'winter' if s['month'] in (12,1,2) else 'summer')))

def fee(s, path, q):
    return math.ceil(q * sum((F(str(edge_field(s,a,b,'fee'))) for a,b in zip(path,path[1:])), F(0)))

def adjacency(s):
    adj = {}
    for k in s['edges']:
        a,b = k.split('|'); adj.setdefault(a,[]).append(b); adj.setdefault(b,[]).append(a)
    return adj

def nearby(s, start, f, adj):
    """Legal local supply paths: <=4 edges; minimize total freight, then length."""
    if not access(s,f,s['hexes'][start]['controller'],'supply'): return {}
    todo=[(F(0),0,(start,))]; best={}; result={}
    while todo:
        cost,n,p=heapq.heappop(todo); h=p[-1]
        if (h,n) in best: continue
        best[h,n]=cost
        if h not in result: result[h]=list(reversed(p))
        if n==4: continue
        for b in sorted(adj.get(h,[])):
            if b in p: continue
            try: route(s,[b,h],f,'supply')
            except ValueError: continue
            heapq.heappush(todo,(cost+F(str(edge_field(s,b,h,'fee'))),n+1,p+(b,)))
    return result

def debit(s,f,q):
    check(integer(q) and s['factions'][f]['cash']>=q,'Insufficient treasury')
    s['factions'][f]['cash']-=q

def transfer(s, f, to, q):
    check(s['phase']=='orders' and access(s,f,to,'supply') and f!=to,'Illegal subsidy')
    debit(s,f,q); s['factions'][to]['cash']+=q

def procure(s,f,d,q):
    """Explicit scenario-defined market limit; spending never creates unlimited food."""
    p=s['depots'][d]
    check(s['phase']=='orders' and integer(q) and access(s,f,p['owner'],'supply') and access(s,f,s['hexes'][p['hex']]['controller'],'supply'),'Illegal purchase')
    check(q<=p['market_left'] and p['stock']+q<=p['modules']*MODULE,'Market or storage limit')
    debit(s,f,q); p['market_left']-=q; p['stock']+=q
    s['ledger']['procured']+=q

def dispatch(s,f,src,dst,q,path):
    check(s['phase']=='orders' and integer(q) and q>0 and src!=dst,'Illegal shipment')
    a,b=s['depots'][src],s['depots'][dst]
    check(path[0]==a['hex'] and path[-1]==b['hex'],'Shipment endpoints')
    check(all(access(s,f,p['owner'],'supply') for p in (a,b)),'Depot permission')
    route(s,path,f,'supply')
    check(q<=min(a['stock'],a['modules']*MODULE-a['used']),'Source stock/throughput limit')
    debit(s,f,fee(s,path,q)); a['stock']-=q; a['used']+=q
    s['shipments'].append(dict(faction=f,dst=dst,q=q,path=path,index=0,progress=0))

def build_depot(s,f,d,modules):
    p=s['depots'][d]
    check(s['phase']=='orders' and integer(modules) and modules>0 and p['owner']==f and s['hexes'][p['hex']]['controller']==f,'Invalid depot construction')
    # Existing or predeclared empty site; construction resources locally procured.
    debit(s,f,15000*modules); p['building']=p.get('building',0)+modules

def load_baggage(s,k,d,q):
    a,p=s['armies'][k],s['depots'][d]
    check(s['phase']=='orders' and a['status']!='inactive' and integer(q) and a['hex']==p['hex'] and access(s,a['faction'],p['owner'],'supply') and access(s,a['faction'],s['hexes'][p['hex']]['controller'],'supply'),'Illegal baggage load')
    check(a['baggage']+q<=15*demand(s,a) and q<=min(p['stock'],p['modules']*MODULE-p['used']),'Baggage or depot limit')
    p['stock']-=q; p['used']+=q; a['baggage']+=q

def shipments(s):
    for x in s['shipments'][:]:
        p=x['path']; i=x['index']; f=x['faction']; dst=s['depots'][x['dst']]
        if i<len(p)-1:
            try: route(s,p[i:i+2],f,'supply')
            except ValueError: continue # held, no teleport or silent destruction
            e=s['edges'][edge(p[i],p[i+1])]
            x['progress']+=float(factor(s,p[i],p[i+1]))
            if x['progress']>=edge_field(s,p[i],p[i+1],'days'):
                x['index']+=1; x['progress']=0
        if x['index']==len(p)-1 and access(s,f,dst['owner'],'supply') and access(s,f,s['hexes'][dst['hex']]['controller'],'supply') and dst['stock']+x['q']<=dst['modules']*MODULE:
            dst['stock']+=x['q']; s['shipments'].remove(x)

def feed(s,a,adj):
    need=demand(s,a); a['required']+=need
    q=min(a['baggage'],need); a['baggage']-=q; got=q
    paths=nearby(s,a['hex'],a['faction'],adj)
    choices=[]
    for d,p in s['depots'].items():
        if p['hex'] in paths and access(s,a['faction'],p['owner'],'supply') and access(s,a['faction'],s['hexes'][p['hex']]['controller'],'supply'):
            path=paths[p['hex']]; choices.append((fee(s,path,MODULE),d,path))
    for _,d,path in sorted(choices):
        p=s['depots'][d]; q=min(need-got,p['stock'],p['modules']*MODULE-p['used'])
        cash=s['factions'][a['faction']]['cash']; lo,hi=0,q
        while lo<hi:
            mid=(lo+hi+1)//2
            if fee(s,path,mid)<=cash: lo=mid
            else: hi=mid-1
        q=lo; debit(s,a['faction'],fee(s,path,q)); p['stock']-=q; p['used']+=q; got+=q
        if got==need: break
    a['consumed']+=got; s['ledger']['consumed']+=got

def starvation(received, required, zero):
    if not required or received==required: return 100,0,0
    if received==0:
        z=zero+1; return 25,10 if z==1 else 50 if z==2 else 60,z
    r=F(received,required)
    if r>=F(3,4): return 75,0,0
    if r>=F(1,2): return 50,1,0
    if r>=F(1,4): return 50,5,0
    return 25,10,0

def validate(s):
    check(integer(s['year']) and 1<=s['month']<=12,'Invalid calendar')
    for f in s['factions'].values():
        check(integer(f['cash']) and integer(f['income']),'Invalid treasury/income')
    for k,p in s['depots'].items():
        check(p['owner'] in s['factions'] and p['hex'] in s['hexes'] and all(integer(p[x]) for x in ('modules','stock','market')) and p['stock']<=p['modules']*MODULE,'Invalid depot '+k)
    for k,a in s['armies'].items():
        check(a['faction'] in s['factions'] and a['hex'] in s['hexes'] and a['home'] in s['hexes'] and all(integer(n) for n in a['units'].values()) and count(a)+a.get('engines',0)<=10000 and integer(a['baggage']) and integer(a['move']) and a['move']>0 and a['status'] in ('active','inactive','assembling','releasing'),'Invalid army '+k)
        if a['status']!='inactive': demand(s,a)
    for k,e in s['edges'].items():
        a,b=k.split('|'); check(a!=b and a in s['hexes'] and b in s['hexes'] and k==edge(a,b) and integer(e['mp']) and e['mp']>0 and 0<=e['winter']<=1 and 0<=e['summer']<=1 and e['fee']>=0 and e['days']>=1,'Invalid edge '+k)
        check(set(e.get('blocked_for',[]))<=set(s['factions']),'Unknown interdicted faction')
        for direction,values in e.get('directions',{}).items():
            check(direction in (a+'>'+b,b+'>'+a) and set(values)<= {'fee','days','summer','winter'},'Invalid direction')
            for key,value in values.items():
                check(type(value) in (int,float) and (value>=0 if key=='fee' else value>=1 if key=='days' else 0<=value<=1),'Invalid directional value')

def begin(s):
    validate(s)
    check(s['phase']=='closed','Turn already open')
    if s['month']==1:
        for f in s['factions'].values(): f['cash']+=f['income']
    for p in s['depots'].values(): p['used']=0; p['market_left']=p['market']
    for a in s['armies'].values():
        a.update(required=0,consumed=0,credit=0,path=[],purpose='hold')
        for k,n in a.pop('regroup',{}).items(): a['units'][k]=a['units'].get(k,0)+n
    s.update(phase='orders',day=0,cursor=0,pending=None)

def order(s,k,path,purpose='march'):
    a=s['armies'][k]; check(s['phase']=='orders' and a['status']=='active','Army not active/orders closed')
    check(path and path[0]==a['hex'] and purpose in ('march','withdraw','resupply'),'Invalid order')
    check(a.get('efficiency',100)==100 or purpose!='march','Under-supplied: resupply or withdraw')
    route(s,path,a['faction'],'transit',invasion=purpose in ('march','withdraw'),allow_origin=True); a['path']=path[1:]; a['purpose']=purpose

def muster(s,k,activate=True):
    a=s['armies'][k]; check(s['phase']=='orders' and a['hex']==a['home'] and s['hexes'][a['home']]['controller']==a['faction'],'Must muster/release at controlled home')
    check(a['status']==('inactive' if activate else 'active'),'Invalid muster state')
    a['status']='assembling' if activate else 'releasing'

def advance(s):
    check(s['phase'] in ('orders','running') and not s['pending'],'Resolve pending battle first')
    s['phase']='running'; ids=sorted(s['armies'],key=lambda k:(s['armies'][k].get('priority',0),k))
    adj=adjacency(s)
    while s['day']<DAYS:
        if s['cursor']==0:
            shipments(s)
            for k in ids:
                a=s['armies'][k]
                if a['status']!='inactive' and count(a): feed(s,a,adj)
        while s['cursor']<len(ids):
            k=ids[s['cursor']]; s['cursor']+=1; a=s['armies'][k]
            if a['status']!='active' or not count(a) or not a['path']: continue
            # Rational monthly MP distributed across elapsed days; no carry into next turn.
            a['credit']=str(F(a['credit'])+F(40*a['move']*a.get('efficiency',100),6*100*DAYS))
            while a['path']:
                b=a['path'][0]; p=[a['hex'],b]
                try: route(s,p,a['faction'],'transit',invasion=a['purpose'] in ('march','withdraw'),allow_origin=True)
                except ValueError: a['path']=[]; break
                c=F(s['edges'][edge(*p)]['mp'])/factor(s,*p)
                if F(a['credit'])<c: break
                a['credit']=str(F(a['credit'])-c)
                enemies=[j for j in ids if s['armies'][j]['hex']==b and count(s['armies'][j]) and s['armies'][j]['status']!='inactive' and hostile(s,a['faction'],s['armies'][j]['faction'])]
                if enemies:
                    s['pending']={'id':f"{s['year']}-{s['month']}-{s['day']}-{k}-{len(s['battles'])}",'attacker':k,'defenders':enemies,'hex':b,'participants':{j:dict(s['armies'][j]['units']) for j in [k]+enemies}}
                    return s['pending']
                a['hex']=b; a['path'].pop(0)
        s['day']+=1; s['cursor']=0
    for a in s['armies'].values():
        e,p,z=starvation(a['consumed'],a['required'],a.get('zero',0)); a.update(efficiency=e,zero=z)
        for k,n in a['units'].items():
            remainder=a.setdefault('attrition_remainder',{})
            lost,remainder[k]=divmod(n*p+remainder.get(k,0),100)
            a['units'][k]-=lost; a['lost'][k]=a['lost'].get(k,0)+lost
        if a['status']=='assembling': a['status']='active'
        if a['status']=='releasing': a['status']='inactive'
    for p in s['depots'].values():
        if s['hexes'][p['hex']]['controller']==p['owner']: p['modules']+=p.pop('building',0)
    s['phase']='closed'; s['month']+=1
    if s['month']==13: s['month']=1; s['year']+=1
    return None

def resolve(s,battle_id,outcomes):
    """External referee results: each committed profile's killed/captured/fled counts.
    Both sides remain at pre-contact positions; movement of participants stops this turn.
    No automatic conquest or combat simulation; routed models regroup next turn (trial).
    """
    b=s['pending']; check(b and b['id']==battle_id,'Unknown or already resolved battle')
    check(set(outcomes)==set(b['participants']),'Exact participants required')
    for j,units in b['participants'].items():
        check(set(outcomes[j])==set(units) and s['armies'][j]['units']==units,'Stale/incomplete outcome')
        for k,n in units.items():
            r=outcomes[j][k]; check(set(r)=={'killed','captured','fled'} and all(integer(x) for x in r.values()) and sum(r.values())<=n,'Invalid casualty count')
    for j,units in outcomes.items():
        a=s['armies'][j]; a['path']=[]
        for k,r in units.items():
            a['units'][k]-=sum(r.values())
            for field,kind in [('lost','killed'),('captured','captured'),('regroup','fled')]:
                bucket=a.setdefault(field,{}); bucket[k]=bucket.get(k,0)+r[kind]
    s['battles'].append(dict(contact=b,outcomes=outcomes)); s['pending']=None

def build_catalog(root):
    """Keep source rows intact: actual roster counts, not guessed deployment splits."""
    p=root/'research/proposals'
    upkeep=json.loads((p/'EVS_LA_upkeep_transport_opening_sensitivity_20261207.json').read_text())
    mobility=json.loads((p/'EVS_LA_mobility_armies_and_objectives_20261205.json').read_text())
    orders=json.loads((p/'EVS_opening_map_orders_20261205.json').read_text())
    return {'factions':[{ 'id':w['id'],'rows':[{k:r[k] for k in ('faction','side','staged','models','counts','profiles','foodTurnSP','annualBudgetSP')} for r in w['rows']]} for w in upkeep['wars']], 'army_columns':mobility['wars'], 'evs_candidate_staging':orders['rows'], 'warning':'Unregistered candidate positions; no legal Second Age board or per-column profile allocation inferred.'}

def geometry(root):
    """Geometry-only reconstruction from verified registration; NOT legal routes."""
    m=json.loads((root/'research/reference/idraluna/IDRALUNA_12MI_GRID_MANIFEST.json').read_text())
    w,h=m['source_size']; d,c,ox,oy=(m[k] for k in ('center_pitch_px','column_pitch_px','origin_x_px','origin_y_px'))
    cells={}
    for q in range(math.floor(-ox/c)-1,math.ceil((w-ox)/c)+1):
        row=0
        for r in range(math.floor(-oy/d)-2,math.ceil((h-oy)/d)+2):
            x=ox+q*c; y=oy+(r+(q%2)/2)*d
            if 0<=x<w and 0<=y<h:
                cells[q,r]={'id':f'I2026-C{q:03d}-R{row:03d}','x':round(x,4),'y':round(y,4),'controller':None}; row+=1
    contacts=[]
    for (q,r),a in cells.items():
        for b in [(q,r-1),(q,r+1)]+[(q+j,r+k) for j in (-1,1) for k in ((-1,0) if q%2==0 else (0,1))]:
            if b in cells and a['id']<cells[b]['id']: contacts.append([a['id'],cells[b]['id']])
    check(len(cells)==22347 and len(contacts)==66426,'Grid registration mismatch')
    return {'nominal_miles':12,'hexes':list(cells.values()),'geometric_contacts':contacts,'edges':{},'warning':'Geometry only; no adopted terrain, ownership or passability. Not the provisional EVS route lattice.'}

def demo():
    """Synthetic six-hex fixture, not a historical scenario."""
    def army(f,h,n): return dict(faction=f,hex=h,home=h,move=6,units={'inf':n},status='active',baggage=0,lost={},captured={},efficiency=100,zero=0)
    return dict(schema_version=1,year=1,month=3,phase='closed',rates={'inf':1},hexes={h:{'controller':'A' if h in 'abcd' else 'B'} for h in 'abcdef'},edges={edge(a,b):dict(mp=2,summer=1,winter=.5,fee=.09501567,days=1) for a,b in [('a','b'),('b','c'),('c','d'),('d','e'),('e','f')]},factions={'A':dict(cash=1000000,income=1000000,enemies=['B']),'B':dict(cash=1000000,income=1000000,enemies=['A'])},depots={'A0':dict(owner='A',hex='a',modules=1,stock=100000,market=100000),'A1':dict(owner='A',hex='c',modules=1,stock=0,market=0),'B0':dict(owner='B',hex='e',modules=1,stock=100000,market=0)},armies={'A1':army('A','a',1000),'A2':army('A','b',1000),'B1':army('B','e',1000)},shipments=[],battles=[],ledger={'procured':0,'consumed':0})

def selftest():
    s=demo(); begin(s); dispatch(s,'A','A0','A1',20000,['a','b','c']); order(s,'A1',list('abcde'))
    b=advance(s); assert b and b['hex']=='e' and s['armies']['A1']['hex']=='d'
    before=copy.deepcopy(s)
    try: resolve(s,b['id'],{})
    except ValueError: pass
    else: raise AssertionError('Invalid battle accepted')
    assert s==before
    result={j:{k:dict(killed=0,captured=0,fled=0) for k in v} for j,v in b['participants'].items()}; result['A1']['inf']['killed']=10; result['A1']['inf']['fled']=20
    resolve(s,b['id'],result); assert advance(s) is None; assert s['month']==4
    assert sum(p['stock'] for p in s['depots'].values())+sum(x['q'] for x in s['shipments'])+sum(a['baggage'] for a in s['armies'].values())+s['ledger']['consumed']==200000
    begin(s); assert count(s['armies']['A1'])+s['armies']['A1']['lost']['inf']==1000
    assert starvation(0,100,0)==(25,10,1) and starvation(0,100,1)==(25,50,2) and starvation(50,100,0)==(50,1,0)
    s=demo(); s['armies']['A1']['units']['inf']=3000; s['armies']['A2']['units']['inf']=3000
    begin(s); build_depot(s,'A','A1',1); advance(s)
    assert s['depots']['A0']['used']==100000 and s['armies']['A2']['consumed']<90000 and s['depots']['A1']['modules']==2
    s=demo(); s['month']=12; begin(s); order(s,'A1',list('abcd')); advance(s); assert s['armies']['A1']['hex']=='d'
    s=demo(); s['armies']['A1']['hex']='e'; s['armies']['A1']['efficiency']=25; begin(s); order(s,'A1',['e','d','c'],'withdraw'); assert s['armies']['A1']['path']==['d','c']
    print('PASS: retreat order, movement, winter, timed shipment, shared capacity, construction, supply conservation, external battle, rollback, regroup, starvation')

def main():
    p=argparse.ArgumentParser(); p.add_argument('command',choices=['demo','selftest','catalog','geometry','step']); p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]); p.add_argument('--state',type=Path); p.add_argument('--orders',type=Path); p.add_argument('--out',type=Path); a=p.parse_args()
    if a.command=='selftest': selftest(); return
    if a.command=='catalog': s=build_catalog(a.root)
    elif a.command=='geometry': s=geometry(a.root)
    elif a.command=='demo': s=demo()
    else:
        check(a.state is not None,'--state required'); s=json.loads(a.state.read_text())
        if s['phase']=='closed': begin(s)
        actions={'order':order,'muster':muster,'dispatch':dispatch,'procure':procure,'transfer':transfer,'build_depot':build_depot,'load_baggage':load_baggage,'resolve':resolve}
        for x in json.loads(a.orders.read_text()) if a.orders else []: actions[x['action']](s,**x['args'])
        if not s['pending']: advance(s)
    raw=json.dumps(s,indent=2,ensure_ascii=False)+'\n'
    if a.out: a.out.write_text(raw)
    else: print(raw,end='')

if __name__=='__main__': main()
