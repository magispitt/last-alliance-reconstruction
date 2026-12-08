"""Review expeditions to both objectives; do NOT authorize unresolved edges or terrain.
The suggested paths minimize an explicit heuristic, not historic distance or fastest time.
"""
import argparse,collections,heapq,json,math,csv
from pathlib import Path
import campaign_session as session
core=session.core
LAND={'open','forest','hills','wetland','tundra','desert','desolation','mountain'}
# Cost penalties are purely to select tractable candidates for referee review.
REVIEW_WEIGHT={'ordinary_land_candidate':0,'minor_stream_ford_candidate':0,'river_crossing_review':12,'mountain_pass_review':40}

def tree(adj,start):
    cost={start:0}; prev={};todo=[(0,start)]
    while todo:
        d,h=heapq.heappop(todo)
        if cost[h]!=d:continue
        for n,w in adj.get(h,()):
            if d+w<cost.get(n,math.inf):cost[n]=d+w;prev[n]=h;heapq.heappush(todo,(d+w,n))
    return cost,prev

def run(board,state):
    cs={c['id']:c for c in board['hexes']};hs=state['hexes'];es=state['edges'];adj=collections.defaultdict(list);relaxed=collections.defaultdict(list);edges={}
    for e in board['candidate_contacts']:
        a,b=e['a'],e['b'];typ=e['status'];k=core.edge(a,b)
        if typ not in REVIEW_WEIGHT or any(cs[x].get('terrain_candidate') not in LAND or cs[x].get('status') not in ('candidate','provisional') for x in (a,b)):continue
        base=e.get('mp_candidate') or 6
        w=base+REVIEW_WEIGHT[typ]+4*sum(x not in hs for x in (a,b))
        relaxed[a].append((b,w));relaxed[b].append((a,w));edges[k]=e
        if k in es:adj[a].append((b,es[k]['mp']));adj[b].append((a,es[k]['mp']))
    targets={x['name']:x['hex'] for x in board['named_points'] if x['name'] in ('Rivendell','Gundabad')}
    result=[];barriers=collections.Counter();sample={}
    for name,dst in targets.items():
        live,_=tree(adj,dst); cost,prev=tree(relaxed,dst)
        for key,a in sorted(state['armies'].items()):
            start=a['home'];f=a['faction'];row=dict(army=key,faction=f,objective=name,origin=start,destination=dst,trial_physical_connected=start in live)
            # legal access under actual trial state, independently from geometric connectivity
            if start in live:
                allowed=collections.defaultdict(list)
                for h,ns in adj.items():
                    if not core.access(state,f,hs[h]['controller'],'transit'):continue
                    for n,w in ns:
                        if core.access(state,f,hs[n]['controller'],'transit'):allowed[h].append((n,w))
                if core.access(state,f,hs[dst]['controller'],'transit'):
                    reachable,_=tree(allowed,dst);row['trial_friendly_transit']=start in reachable
                else:row['trial_friendly_transit']=False
            else:row['trial_friendly_transit']=False
            if start not in cost:
                row.update(status='No route in candidate contact graph');result.append(row);continue
            path=[start]
            while path[-1]!=dst:path.append(prev[path[-1]])
            unresolved=[];foreign=set();unassigned=set()
            for h in path:
                if h not in hs:unassigned.add(h)
                elif not core.access(state,f,hs[h]['controller'],'transit'):foreign.add(hs[h]['controller'])
            for x,y in zip(path,path[1:]):
                k=core.edge(x,y);e=edges[k]
                if k not in es:
                    reason=e['status'] if e['status'] in ('mountain_pass_review','river_crossing_review') else 'missing territorial assignment'
                    unresolved.append({'edge':k,'reason':reason});barriers[(name,k,reason)]+=1;sample[(name,k,reason)]=[x,y]
            row.update(status='review corridor only',distance_miles=12*(len(path)-1),review_score=cost[start],unresolved_edges=unresolved,unassigned_hexes=len(unassigned),foreign_controllers=sorted(foreign),path=path)
            result.append(row)
    top=[dict(objective=n,edge=k,reason=r,columns=count) for (n,k,r),count in barriers.most_common()]
    return dict(classification='NONEXECUTABLE REVIEW PATHS — NO NEW PERMISSION OR PASSABILITY',targets=targets,rows=result,shared_review_priority=top,summary={n:dict(columns=sum(r['objective']==n for r in result),physical_connected=sum(r['objective']==n and r['trial_physical_connected'] for r in result),friendly_transit=sum(r['objective']==n and r['trial_friendly_transit'] for r in result),review_path_available=sum(r['objective']==n and 'path' in r for r in result)) for n in targets})

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--dir',type=Path,default=Path(__file__).resolve().parent);a=p.parse_args();b=json.loads((a.dir/'extended_board.json').read_text());s=json.loads((a.dir/'full_opening/opening_state.json').read_text());r=run(b,s);(a.dir/'route_review.json').write_text(json.dumps(r,separators=(',',':'))+'\n');
    with (a.dir/'route_review_priority.csv').open('w',newline='') as f:
        wr=csv.DictWriter(f,fieldnames=['objective','edge','reason','columns']);wr.writeheader();wr.writerows(r['shared_review_priority'])
    print(json.dumps(r['summary'],indent=2));print(r['shared_review_priority'][:10])
