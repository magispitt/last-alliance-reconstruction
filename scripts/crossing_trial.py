"""Optional fictional tabletop ford overlay; does not establish historical crossings.
Uses only already assigned land endpoints along recorded review corridors.
No mountain passes, neutral permissions, new ownership or food are supplied.
"""
import argparse, collections, json
from pathlib import Path
import map_referee as referee
core=referee.core


def build(state,board,review):
    edges={core.edge(e['a'],e['b']):e for e in board['candidate_contacts']}
    counts=collections.Counter(e['edge'] for r in review['rows'] for e in r.get('unresolved_edges',[]) if e['reason']=='river_crossing_review')
    decisions={'edges':[]}
    for key,uses in sorted(counts.items()):
        e=edges[key];a,b=e['a'],e['b']
        if key in state['edges'] or a not in state['hexes'] or b not in state['hexes']:continue
        ta,tb=(state['hexes'][h]['terrain'] for h in (a,b))
        cost={'open':2,'forest':3,'hills':3,'wetland':4,'tundra':3,'desert':3,'desolation':3}
        if ta not in cost or tb not in cost:continue
        streams=max(1,e.get('river_intersections',1))
        decisions['edges'].append(dict(a=a,b=b,mp=max(cost[ta],cost[tb])+2*streams,summer=1,winter=.5 if 'tundra' in (ta,tb) else 1 if 'desert' in (ta,tb) else .75,fee=.09501567,days=2+streams,reason=f'OPTIONAL ALPHA FORD ASSUMPTION; mapped river intersection(s) {streams}; shared review corridors {uses}; location and ford viability unverified.'))
    trial=referee.apply(state,board,decisions)
    return trial,decisions


def connectivity(s,targets):
    adj=core.adjacency(s);out={}
    def reach(start,f=None):
        if start not in s['hexes']:return set()
        if f is not None and not core.access(s,f,s['hexes'][start]['controller'],'transit'):return set()
        seen={start};todo=[start]
        for h in todo:
            for n in adj.get(h,[]):
                if n in seen or not core.factor(s,n,h):continue
                if f is not None and not core.access(s,f,s['hexes'][n]['controller'],'transit'):continue
                seen.add(n);todo.append(n)
        return seen
    for name,dst in targets.items():
        physical=reach(dst);friendly={f:reach(dst,f) for f in s['factions']}
        out[name]={'physical':sum(a['home'] in physical for a in s['armies'].values()),'friendly':sum(a['home'] in friendly[a['faction']] for a in s['armies'].values()),'friendly_columns':[k for k,a in s['armies'].items() if a['home'] in friendly[a['faction']]]}
    return out


if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--dir',type=Path,default=Path(__file__).resolve().parent);a=p.parse_args();d=a.dir
    s,b,r=(json.loads((d/k).read_text()) for k in ('full_opening/opening_state.json','extended_board.json','route_review.json'))
    trial,decisions=build(s,b,r);report=dict(classification='OPTIONAL FICTIONAL TABLETOP CROSSING ASSUMPTIONS, NOT HISTORICAL EVIDENCE',crossings=len(decisions['edges']),before=connectivity(s,r['targets']),after=connectivity(trial,r['targets']))
    for k,v in [('trial_connected_state.json',trial),('trial_crossings.json',decisions),('trial_crossings_report.json',report)]: (d/k).write_text(json.dumps(v,separators=(',',':'))+'\n')
    print(json.dumps(report,indent=2))
