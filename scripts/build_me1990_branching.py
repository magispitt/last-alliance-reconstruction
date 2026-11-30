"""Branching real-grid exercise; no historical numeric or route adoption."""
import json,math,hashlib,argparse,copy,heapq
from pathlib import Path
from PIL import Image,ImageDraw
from build_me1990_opening_slice import load,run,P,st
from me1990_banners import make_state,start_month,subsist,scout
from me1990_march import march
from me1990_battles import close_battle_phase
from me1990_sieges import shelter,invest,tick,close_siege_phase
ROOT=Path(__file__).resolve().parents[1]
MAP=ROOT/'deliverables/03_ME1990_BRANCHING_OPENING_GAMEPLAY.json'
def k(q,r):return f'I2026-C{q:03d}-R{r:03d}'
def shortest(m,a,b,blocked=()):
    graph={t['id']:[] for t in m['tiles']}
    for e in m['routes']:
        x,y=e['a'],e['b'];cost=P['edge_ticks'][e['mode']]
        graph[x].append((y,cost));graph[y].append((x,cost))
    seen=set();queue=[(0,a,[a])]
    while queue:
        cost,n,path=heapq.heappop(queue)
        if n in seen or n in blocked:continue
        seen.add(n)
        if n==b:return cost,path
        for y,c in graph[n]:
            if y not in seen:heapq.heappush(queue,(cost+c,y,path+[y]))
    return None
def validate(m,g,old):
    assert hashlib.sha256((ROOT/g['source_path']).read_bytes()).hexdigest()==m['source_sha256']==g['source_sha256']
    assert m['tiles'][:20]==old['tiles'] and m['routes'][:19]==old['routes']
    assert len(m['tiles'])==47 and len(m['routes'])==47
    d,c,ox,oy=(g[x] for x in ('center_pitch_px','column_pitch_px','origin_x_px','origin_y_px'))
    pos={t['id']:(ox+t['column']*c,oy+(t['visible_row']-t['column']%2/2)*d) for t in m['tiles']}
    assert len(pos)==len(m['tiles'])
    for t in m['tiles']:
        assert t['id']==k(t['column'],t['visible_row']) and t['economic_allocation']=='UNALLOCATED' and t['sa3429_terrain']=='UNKNOWN'
    assert len({frozenset((e['a'],e['b'])) for e in m['routes']})==len(m['routes'])
    for e in m['routes']:
        assert abs(math.dist(pos[e['a']],pos[e['b']])-d)<1e-6 and e['permission']=='EXERCISE_ONLY'
    assert all(shortest(m,k(119,86),t) is not None for t in pos)
    west=shortest(m,k(121,85),k(136,80),[k(126,75)])
    north=shortest(m,k(121,85),k(136,80),[k(126,84)])
    assert k(126,84) in west[1] and k(126,75) in north[1]
    assert shortest(m,k(121,85),k(136,80),[k(126,75),k(126,84)]) is None
    return pos,west,north
def exercise(m,d):
    d=copy.deepcopy(d)
    d['forage'].update({t['id']:0 for t in m['tiles'] if t['id'] not in d['forage']})
    d['forage'][k(126,75)]=2
    # Separate northern exercise: synthetic opening positions, neutral access only for passage.
    for b in d['banners']:
        if b['id']=='G1':b['tile']=k(123,78);b['baggage']=3
        if b['id']=='M2':b['tile']=k(126,75)
    s=make_state(m,d)
    s=start_month(s,{'Good':6,'Evil':1})
    s=subsist(s,'Good',{'G1':'baggage','G2':'forage'})
    s=scout(s,'Good',{'G1':k(123,77)})
    route=[k(123,77),k(123,76),k(124,75),k(125,75),k(126,75)]
    orders={'G1':[st(x,'baggage' if i in (0,4) else None) for i,x in enumerate(route)]}
    denied=march(s,'Good',orders,P)
    assert denied.history[-1][-1]['multi_edge_march']['G1']['stop']=='neutral_permission'
    s.passage.update(('Gondor',x) for x in route if s.control[x]=='Independent')
    permitted=march(s,'Good',orders,P)
    assert permitted.contacts=={'G1':k(126,75)} and permitted.banners['G1'].tile==k(125,75)
    assert permitted.control[k(125,75)]=='Independent'
    report=permitted.history[-1][-1]['multi_edge_march']['G1']
    assert report['ticks']==12 and report['stop']=='contact_pending'
    s=shelter(permitted,'Good',k(126,75),True)
    s=close_battle_phase(s,'Good');s=invest(s,'Good',k(126,75));s=tick(s,'Good',k(126,75),'hold');s=close_siege_phase(s,'Good')
    assert s.sieges and s.control[k(126,75)]=='Mordor'
    return {'denied_stop':denied.history[-1][-1]['multi_edge_march']['G1']['stop'],'permitted_march':report,'gate_control':s.control[k(126,75)],'siege':k(126,75) in s.sieges}
def main(out):
    old,d,g=load();m=json.loads(MAP.read_text());pos,west,north=validate(m,g,old)
    # Previous corridor replay preserved; new northern exercise independently tests gate and neutral access.
    result={'western_replay':run(old,d),'northern_exercise':exercise(m,d),'routes':{name:{'edges':len(v[1])-1,'nominal_miles':12*(len(v[1])-1),'ticks':v[0],'path':v[1]} for name,v in [('west',west),('north',north)]},'tiles':len(m['tiles']),'edges':len(m['routes'])}
    out.mkdir(parents=True,exist_ok=True)
    im=Image.open(ROOT/g['source_path']).convert('RGB');x,y,x1,y1=m['source_crop'];im=im.crop((x,y,x1,y1));draw=ImageDraw.Draw(im)
    p=lambda a:(pos[a][0]-x,pos[a][1]-y)
    for i,e in enumerate(m['routes']):draw.line([p(e['a']),p(e['b'])],fill=(255,40,170) if i<19 else (30,160,255),width=3)
    for t in m['tiles']:
        a,b=p(t['id']);draw.ellipse((a-3,b-3,a+3,b+3),fill='white',outline='black')
    im.save(out/'branching_overlay.png')
    (out/'branching_replay.json').write_text(json.dumps(result,indent=2)+'\n')
    print('BRANCH_RESULT',json.dumps(result))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'generated/branching-opening');main(p.parse_args().out)
