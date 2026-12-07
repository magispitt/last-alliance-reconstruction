"""Opt-in research supply planner; no historical or engine-state adoption."""
import argparse,csv,json,copy
from collections import defaultdict,deque,Counter
from pathlib import Path


def load(map_path,hex_path,sector_path,preset='Central',access=1):
    if access not in (0,1,5): raise ValueError('unsupported access case')
    m=json.loads(Path(map_path).read_text())
    def rows(path):
        with open(path,newline='') as f:return [r for r in csv.DictReader(f) if r['preset']==preset]
    h,s=rows(hex_path),rows(sector_path)
    key=f'grain_access_{access}pct_kg_GAMEPLAY'
    owners={t['id']:t['owner'] for t in m['tiles']}
    stock={r['hex_id']:{'owner':r['initial_owner'],'kg':int(r[key])} for r in h}
    reserves={r['sector_id']:{'owner':r['source_owner'],'kg':int(r[key+'_off_map'])} for r in s}
    if len(stock)!=len(h) or len(reserves)!=len(s) or any(owners.get(t)!=x['owner'] for t,x in stock.items()):raise ValueError('map/ledger mismatch')
    sums=Counter()
    for r in h:sums[r['sector_id']]+=int(r[key])
    for r in s:
        if sums[r['sector_id']]!=int(r[key+'_on_map']) or sums[r['sector_id']]+reserves[r['sector_id']]['kg']!=int(r[key+'_total']):raise ValueError('stock conservation')
    if set(sums)-set(reserves):raise ValueError('unknown sector')
    return m,{'stocks':stock,'reserves':reserves}


def plan(m,ledger,faction,control,entry,demands,edge_cap,entry_cap,blocked=(),cuts=()):
    """Maximize total delivered kg in one static period, not banner fairness."""
    def nat(x):
        if type(x)!=int or x<0:raise ValueError('nonnegative integer required')
        return x
    nodes={t['id'] for t in m['tiles']}; blocked=set(blocked); cuts={frozenset(e) for e in cuts}
    if len(nodes)!=len(m['tiles']) or set(control)!=nodes or entry not in nodes or not blocked<=nodes:raise ValueError('map/control mismatch')
    if not set(demands)<=nodes or not set(ledger['stocks'])<=nodes:raise ValueError('unknown tile')
    nat(edge_cap);nat(entry_cap)
    S,T,E=('source',),('sink',),('entry',)
    adj=defaultdict(dict); original={}; source_ids={}; route_keys=set()
    def add(a,b,c,rev=0):
        if b in adj[a]:raise ValueError('duplicate arc')
        adj[a][b]=nat(c);adj[b][a]=nat(rev);original[a,b]=c;original[b,a]=rev
    def friendly(t):return control[t]==faction
    def opened(t):return friendly(t) and t not in blocked
    for e in m['routes']:
        a,b=e['a'],e['b']; k=frozenset((a,b))
        if a not in nodes or b not in nodes or len(k)!=2 or k in route_keys:raise ValueError('bad route')
        route_keys.add(k)
        if e['permission']=='EXERCISE_ONLY' and k not in cuts and opened(a) and opened(b):add(a,b,edge_cap,edge_cap)
    if cuts-route_keys:raise ValueError('unknown cut')
    for t,x in sorted(ledger['stocks'].items()):
        kg=nat(x['kg'])
        if x['owner']==faction and friendly(t) and kg:
            v=('local',t);source_ids[v]=t;add(S,v,kg);add(v,t,kg)
    for r,x in sorted(ledger['reserves'].items()):
        kg=nat(x['kg'])
        if x['owner']==faction and opened(entry) and kg:
            v=('reserve',r);source_ids[v]=r;add(S,v,kg);add(v,E,kg)
    if opened(entry):add(E,entry,entry_cap)
    for t,kg in sorted(demands.items()):
        nat(kg)
        if friendly(t):
            if t in ledger['stocks'] and ledger['stocks'][t]['owner']!=faction:raise ValueError('foreign stock at demand tile')
            add(t,T,kg)
    def bfs(a,b,graph):
        parent={a:None};q=deque([a])
        while q and b not in parent:
            u=q.popleft()
            for v,c in graph[u].items():
                if c>0 and v not in parent:parent[v]=u;q.append(v)
        if b not in parent:return None,set(parent)
        path=[b]
        while path[-1]!=a:path.append(parent[path[-1]])
        return path[::-1],set(parent)
    total=0
    while True:
        path,reach=bfs(S,T,adj)
        if path is None:break
        edges=list(zip(path,path[1:]));q=min(adj[a][b] for a,b in edges)
        for a,b in edges:adj[a][b]-=q;adj[b][a]+=q
        total+=q
    cut=sum(c for (a,b),c in original.items() if a in reach and b not in reach)
    if cut!=total:raise AssertionError('max flow/min cut')
    flow=defaultdict(dict)
    for (a,b),c in original.items():
        f=c-adj[a][b]
        if f>0:flow[a][b]=f
    deliveries=[];local=[];supplied=Counter()
    # Decompose final net flow, not augmenting paths (which can reverse earlier flows).
    while True:
        path,_=bfs(S,T,flow)
        if path is None:break
        edges=list(zip(path,path[1:]));q=min(flow[a][b] for a,b in edges)
        for a,b in edges:flow[a][b]-=q
        origin=path[1];route=[v for v in path[2:-1] if isinstance(v,str)]
        tx={'source':source_ids[origin],'path':route,'kg':q}
        if origin[0]=='local' and len(route)==1:local.append(tx)
        else:deliveries.append(tx)
        supplied[route[-1]]+=q
    if sum(supplied.values())!=total:raise AssertionError('decomposition')
    return {'demand_kg':sum(demands.values()),'delivered_kg':total,'shortfall_kg':sum(demands.values())-total,'by_tile':{t:supplied[t] for t in demands},'transactions':deliveries,'local_consumption':local,'min_cut_kg':cut}


def replay(m,ledger,faction,control,entry,demands,edge_cap,entry_cap,result,blocked=(),cuts=()):
    """Independent transaction audit; atomic full-period payment or unchanged input.
    Mirrors physical_supply.deliver path/entry constraints, not an actual engine call.
    """
    l=copy.deepcopy(ledger);blocked=set(blocked);cuts={frozenset(e) for e in cuts}
    if set(l['stocks'])&set(l['reserves']):raise ValueError('ambiguous sources')
    route_keys={frozenset((e['a'],e['b'])) for e in m['routes'] if e['permission']=='EXERCISE_ONLY'}-cuts
    used=Counter();entry_used=0
    def total_stock(x):return sum(y['kg'] for k in ('stocks','reserves') for y in x[k].values())
    before=total_stock(l)
    for tx in result['transactions']:
        src,path,kg=tx['source'],tx['path'],tx['kg']
        if type(kg)!=int or kg<=0 or not path or len(path)!=len(set(path)) or any(control.get(t)!=faction or t in blocked for t in path):raise ValueError('invalid path')
        if src in l['reserves']:
            s=l['reserves'][src];entry_used+=kg
            if path[0]!=entry or entry_used>entry_cap:raise ValueError('entry exceeded')
        else:
            s=l['stocks'][src]
            if len(path)<2 or path[0]!=src:raise ValueError('invalid local transfer')
        if s['owner']!=faction or s['kg']<kg:raise ValueError('stock exceeded')
        for a,b in zip(path,path[1:]):
            k=frozenset((a,b));used[k]+=kg
            if k not in route_keys or used[k]>edge_cap:raise ValueError('route exceeded')
        s['kg']-=kg
        dest=l['stocks'].setdefault(path[-1],{'owner':faction,'kg':0})
        if dest['owner']!=faction:raise ValueError('foreign stock at destination')
        dest['kg']+=kg
    if total_stock(l)!=before:raise AssertionError('transfer conservation')
    for t,kg in result['by_tile'].items():
        if kg<0 or kg>demands[t] or kg>l['stocks'].get(t,{'kg':0})['kg']:raise AssertionError('delivery audit')
    if sum(result['by_tile'].values())!=result['delivered_kg'] or result['shortfall_kg']!=sum(demands.values())-result['delivered_kg']:raise AssertionError('demand audit')
    # Engine rejects underfunded subsistence rather than automatically reducing strength.
    if result['shortfall_kg']:
        return ledger,{'paid':False,'consumed_kg':0,'attempted_delivery_kg':result['delivered_kg']}
    for t,kg in demands.items():
        s=l['stocks'].get(t,{'owner':faction,'kg':0})
        if control[t]!=faction or s['owner']!=faction or s['kg']<kg:raise ValueError('consumption not funded')
        s['kg']-=kg
    consumed=sum(demands.values())
    if before-total_stock(l)!=consumed:raise AssertionError('consumption conservation')
    return l,{'paid':True,'consumed_kg':consumed,'entry_used_kg':entry_used,'edge_count':len(used),'transactions':len(result['transactions'])}


def annual(m,ledger,faction,control,entry,monthly_sp,edge_cap=600000,entry_cap=1000000,winter_edge_cap=None,winter_entry_cap=None):
    """Constant-strength six months + winter, no harvest or automatic attrition."""
    log=[];l=ledger
    for i,days in enumerate([30]*6+[185]):
        ec=edge_cap if i<6 or winter_edge_cap is None else winter_edge_cap
        ic=entry_cap if i<6 or winter_entry_cap is None else winter_entry_cap
        demand={t:sp*850*days for t,sp in monthly_sp.items()}
        r=plan(m,l,faction,control,entry,demand,ec,ic)
        l,a=replay(m,l,faction,control,entry,demand,ec,ic,r)
        log.append({'period':i+1,'days':days,'demand_kg':r['demand_kg'],'delivered_kg':r['delivered_kg'],**a})
        if not a['paid']:break
    return l,log


def main():
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('map','hex','sector','policy'):p.add_argument(k)
    a=p.parse_args();cfg=json.loads(Path(a.policy).read_text())
    if cfg.pop('classification',None)!='GAMEPLAY_ASSUMPTION':raise ValueError('explicit gameplay classification required')
    m,l=load(a.map,a.hex,a.sector,cfg.pop('preset','Central'),cfg.pop('access',1))
    control={t['id']:t['initial_occupation'] for t in m['tiles']}
    control.update(cfg.pop('control_overrides',{}));cfg['control']=control
    r=plan(m,l,**cfg);_,audit=replay(m,l,result=r,**cfg)
    print(json.dumps({'classification':'GAMEPLAY_ASSUMPTION','plan':r,'audit':audit},indent=2))

if __name__=='__main__':main()
