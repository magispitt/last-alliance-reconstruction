"""Standalone deterministic checks for the nine-sector manual playtest.
GAMEPLAY_ASSUMPTION only. Does not assert historical roads or engine integration.
Run: python3 scripts/test_nine_sector_supply_siege.py
"""
from collections import deque

EDGES = [('IM01','NE03'),('NE03','NE05'),('NE05','NE13'),('NE13','MO02'),('MO02','MO01'),('KD02','NE03'),('GW01','NE05'),('LO01','NE05')]
OPTIONAL = {frozenset(x) for x in EDGES[5:]}

def neighbors(active_optional=()):
    enabled={frozenset(e) for e in active_optional}
    graph={x:set() for e in EDGES for x in e}
    for a,b in EDGES:
        if frozenset((a,b)) in OPTIONAL and frozenset((a,b)) not in enabled: continue
        graph[a].add(b);graph[b].add(a)
    return graph

def supplied(province, side, control, depots, supply_treaties=(), graph=None):
    """Only owned territory or explicitly supplied treaty territory carries supply."""
    graph=graph or neighbors()
    permitted={p for p,c in control.items() if c==side}
    permitted.update(p for p,grant in supply_treaties if grant==side and control.get(p)=='Independent')
    if province not in permitted or depots[side] not in permitted:return False
    seen={depots[side]};queue=deque(seen)
    while queue:
        here=queue.popleft()
        for nxt in graph[here]&permitted:
            if nxt not in seen:seen.add(nxt);queue.append(nxt)
    return province in seen

def siege_step(markers, besieger_at, control, depots, supply_treaties=(), interrupted=False):
    """Markers reset on interruption; no marker without supply; gate transfers on second."""
    if interrupted:return 0,False
    if besieger_at!='NE13' or control['MO02']!='Evil':return markers,False
    if not supplied('NE13','Good',control,depots,supply_treaties):return 0,False
    markers+=1
    if markers>=2:return markers,True
    return markers,False

def test_all():
    graph=neighbors()
    assert len(graph)==9 and sum(map(len,graph.values()))==10
    assert len(neighbors([('KD02','NE03'),('GW01','NE05'),('LO01','NE05')])['NE05'])==4
    control={p:'Independent' for p in graph};control.update(IM01='Good',NE03='Good',MO02='Evil',MO01='Evil')
    depots={'Good':'IM01','Evil':'MO01'}
    assert not supplied('NE13','Good',control,depots)
    assert siege_step(0,'NE13',control,depots)==(0,False)
    assert siege_step(1,'NE13',control,depots)==(0,False), 'loss of supply must erase siege progress'
    assert not supplied('NE13','Good',control,depots,supply_treaties=[('NE13','Good')])
    treaties=[('NE05','Good'),('NE13','Good')]
    assert supplied('NE13','Good',control,depots,treaties)
    assert siege_step(0,'NE13',control,depots,supply_treaties=treaties)==(1,False)
    assert siege_step(1,'NE13',control,depots,supply_treaties=treaties,interrupted=True)==(0,False)
    assert siege_step(1,'NE13',control,depots,supply_treaties=treaties)==(2,True)
    assert siege_step(1,'NE13',control,depots,supply_treaties=[('NE13','Good')])==(0,False), 'broken transit treaty must reset progress'
    control['NE05']='Good';control['NE13']='Good'
    assert supplied('NE13','Good',control,depots)
    assert siege_step(0,'NE13',control,depots)==(1,False)
    assert siege_step(1,'NE13',control,depots)==(2,True)
    print('PASS: nine-sector supply and siege assertions')

if __name__=='__main__':test_all()
