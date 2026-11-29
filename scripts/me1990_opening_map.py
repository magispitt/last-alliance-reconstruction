"""Validate a schematic ME1990 opening theatre; coordinates are not historical distances."""
import csv,json
from pathlib import Path
from collections import defaultdict,deque
ROOT=Path(__file__).resolve().parents[1]
MAP=ROOT/'deliverables/03_ME1990_3429_OPENING_HEX_GAMEPLAY.json'
SEED=ROOT/'deliverables/03_provinces_SOURCE_SEED.csv'
def edge(a,b): return frozenset((a,b))
def distance(a,b):
    x,y=a['q']-b['q'],a['r']-b['r']
    return max(abs(x),abs(y),abs(x+y))
def validate(m,seeds):
    tiles=m['tiles']; by={t['id']:t for t in tiles}
    if len(by)!=len(tiles) or len({(t['q'],t['r']) for t in tiles})!=len(tiles): raise ValueError('Duplicate ID or coordinates')
    if m['metric_scale_km'] is not None: raise ValueError('Unverified metric scale')
    for t in tiles:
        if t['sector'] not in seeds or seeds[t['sector']]['owner_first_order']!=t['owner']: raise ValueError('Sector ownership mismatch')
        if any(seeds[t['sector']][k]!='1' for k in ('in_minimal','in_central','in_maximal')): raise ValueError('Inactive sector')
        if t['economic_allocation']!='UNALLOCATED' or t['classification']!='GAMEPLAY_ASSUMPTION': raise ValueError('Unallocated schematic only')
    contacts={edge(a['id'],b['id']) for i,a in enumerate(tiles) for b in tiles[i+1:] if distance(a,b)==1}
    seen=set(); graph=defaultdict(set)
    for field in ('routes','blocked_contacts'):
        for e in m[field]:
            k=edge(e['a'],e['b'])
            if k not in contacts or k in seen or e['classification']!='GAMEPLAY_ASSUMPTION': raise ValueError('Invalid edge')
            seen.add(k)
            if field=='routes':
                if not e['source'] or not e['requires_scouting'] or e['supply']!='separate_authorization': raise ValueError('Route metadata')
                graph[e['a']].add(e['b']);graph[e['b']].add(e['a'])
            elif not e['reason']: raise ValueError('Blocked edge reason')
    if seen!=contacts: raise ValueError('Unclassified touching edge')
    def reachable(start,exclude=()):
        found={start};q=deque([start])
        while q:
            a=q.popleft()
            for b in graph[a]:
                if b not in found and b not in exclude: found.add(b);q.append(b)
        return found
    if reachable('OSG')!=set(by): raise ValueError('Disconnected graph')
    if 'BARAD' not in reachable('ITHIL',('DAG','GATE','UDUN')): raise ValueError('Western corridor absent')
    if 'BARAD' not in reachable('DAG',('WESTPASS','ITHIL')): raise ValueError('Northern corridor absent')
    if 'BARAD' in reachable('OSG',('WESTPASS','GATE')): raise ValueError('Unintended mountain bypass')
    if m['initial_treaties']: raise ValueError('Unexpected initial treaty')
    return len(tiles),len(m['routes']),len(m['blocked_contacts']),len({t['sector'] for t in tiles})
if __name__=='__main__':
    with SEED.open(encoding='utf-8',newline='') as f: seeds={r['sector_id']:r for r in csv.DictReader(f)}
    m=json.loads(MAP.read_text(encoding='utf-8'))
    print('PASS: tiles, candidate routes, blocked contacts, sectors:',validate(m,seeds))
