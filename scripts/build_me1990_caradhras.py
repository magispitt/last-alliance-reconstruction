"""Bounded Caradhras/Lorinand exercise, with separately opt-in southern crossing.
Neither pass alignment nor ford is adopted as historical infrastructure.
"""
import argparse,csv,json,copy,math,collections,io,base64
from pathlib import Path
from PIL import Image,ImageDraw
from build_me1990_western_vales import main as prior,IM
from build_me1990_northern_approach import D,run
from build_me1990_branching import k,shortest
from build_idraluna_terrain import M,ROOT,SWATCHES
from build_idraluna_infrastructure import classify,line_hits,river_ink
from build_me1990_opening_slice import P
from me1990_winter_siege_replay import reject
# Explicit single trial pass alignment, not a drawn road or Moria tunnel.
PASS=[k(88,50),k(88,51),k(88,52),k(89,53)]+[k(q,53) for q in range(90,99)]
L=k(102,54);DW=k(94,53);WEST=k(104,53);EAST=k(105,53);ATTACH=k(109,53)
FORD=frozenset((WEST,EAST))
TRIBUTARY=frozenset((k(90,43),k(90,44)))
def edge(a,b):return frozenset((a,b))
def without(m,pairs):
    n=copy.deepcopy(m);n['routes']=[e for e in n['routes'] if edge(e['a'],e['b']) not in pairs];return n
def main(out):
    out.mkdir(parents=True,exist_ok=True);prior(out/'prior')
    old=json.loads((out/'prior/western_vales_map_GAMEPLAY.json').read_text());m=copy.deepcopy(old)
    assert len(old['tiles'])==533 and len(old['routes'])==1212
    g=json.loads(M.read_text());im=Image.open(ROOT/g['source_path']).convert('RGB');d=g['center_pitch_px']
    with (out/'prior/prior/geometry/idraluna_grid_index.csv').open() as f:nodes={x['id']:x for x in csv.DictReader(f)}
    def xy(t):return tuple(float(nodes[t][z]) for z in ('x_px','y_px'))
    palette={name:im.getpixel(pt) for name,pt in SWATCHES.items()}
    offsets=[(dx,dy) for dx in (-14,-9,0,9,14) for dy in (-13,-8,8,13) if abs(dx)+abs(dy)<28]
    def terrain(t):
        x,y=xy(t);votes=collections.Counter()
        for dx,dy in offsets:
            rgb=im.getpixel((round(x+dx),round(y+dy)))
            ds=sorted((math.dist(rgb,v),name) for name,v in palette.items())
            if ds[0][0]<=33 and ds[1][0]-ds[0][0]>=9:votes[ds[0][1]]+=1
        ranked=votes.most_common();best,count=ranked[0] if ranked else ('review',0)
        second=ranked[1][1] if len(ranked)>1 else 0
        return 'review' if count/len(offsets)<.55 or (count-second)/len(offsets)<.25 or nodes[t]['overlay_review'] or nodes[t]['border_clipped']=='1' else best
    oldids={t['id'] for t in old['tiles']};oldedges={edge(e['a'],e['b']) for e in old['routes']}
    west={k(q,r) for r in range(41,52) for q in range(87,94)}|{IM}
    lorien={k(q,r) for r in range(52,55) for q in range(97,104)}|{WEST}
    east={k(q,r) for r in range(52,55) for q in range(105,110)}|{k(104,54)}
    # No automatic cross-bank edges; optional crossing is the sole connection.
    region=west|set(PASS)|lorien|east
    rec={t:{'id':t,'artwork_screen':terrain(t),'status':'PRESERVED' if t in oldids else 'WITHHELD','sa3429_control':'UNKNOWN'} for t in sorted(region)}
    pass_edges={edge(a,b) for a,b in zip(PASS,PASS[1:])}
    with (out/'prior/prior/geometry/idraluna_geometric_contacts.csv').open() as f:
        contacts={edge(e['a'],e['b']) for e in csv.DictReader(f) if {e['a'],e['b']}<=region}
    assert pass_edges|{FORD,TRIBUTARY}<=contacts
    assert all(rec[t]['artwork_screen']!='water' for t in PASS)
    allowed={t for t,x in rec.items() if x['artwork_screen'] in ('open','hills','forest')}|{IM,L,WEST,EAST,ATTACH}
    review=[];proposed=[]
    for pair in sorted(contacts,key=lambda x:sorted(x)):
        a,b=sorted(pair);river,road,*_=classify(im,xy(a),xy(b),d,*['open' if t in (IM,L) else rec[t]['artwork_screen'] for t in (a,b)])
        hits,_=line_hits(im,xy(a),xy(b),river_ink,band=1)
        mode='';status='WITHHELD'
        if pair in oldedges:status='PRESERVED'
        elif pair==FORD:status='OPTIONAL_CROSSING';mode='river_crossing'
        elif pair==TRIBUTARY:
            assert river=='RIVER_INK_CANDIDATE' or hits>0, (a,b,river,hits)
            status='CANDIDATE';mode='river_crossing'
        elif pair in pass_edges:status='CANDIDATE';mode='mountain_corridor'
        elif pair<=allowed and (pair<=west or pair<=lorien or pair<=east) and not pair<=oldids and river=='NO_STRONG_SIGNAL_UNKNOWN' and hits<=2:
            status='CANDIDATE';mode='land'
        x={'a':a,'b':b,'river_signal':river,'road_signal':road,'centre_river_hits':hits,'status':status,'mode':mode};review.append(x)
        if status=='CANDIDATE':proposed.append(x)
    reach=set(oldids)
    while True:
        n=len(reach)
        for e in proposed:
            if {e['a'],e['b']}&reach:reach.update((e['a'],e['b']))
        if len(reach)==n:break
    print('CARADHRAS_DIAGNOSTIC',json.dumps({'unreached_pass':[t for t in PASS if t not in reach],'sites':{t:rec[t] for t in (L,WEST,EAST,ATTACH)},'optional':next(x for x in review if edge(x['a'],x['b'])==FORD),'tributary':next(x for x in review if edge(x['a'],x['b'])==TRIBUTARY)}))
    print('CONNECTIVITY_DIAGNOSTIC',json.dumps({'rows':{str(r):[(q,rec[k(q,r)]['artwork_screen'],k(q,r) in reach) for q in range(87,110) if k(q,r) in rec] for r in range(40,55)},'pass_start_edges':[e for e in review if k(88,51) in (e['a'],e['b'])],'west_link':[e for e in review if e['status']=='CANDIDATE' and ((e['a'] in reach)!=(e['b'] in reach))]}))
    assert set(PASS)|{L,WEST,EAST,ATTACH}<=reach
    ford_rec=next(x for x in review if edge(x['a'],x['b'])==FORD)
    assert ford_rec['river_signal']=='RIVER_INK_CANDIDATE' or ford_rec['centre_river_hits']>0, ford_rec
    for t,x in rec.items():
        if t in oldids or t not in reach:continue
        x['status']='EXERCISE_ONLY'
        q,r=int(nodes[t]['column']),int(nodes[t]['visible_row'])
        m['tiles'].append({'id':t,'column':q,'visible_row':r,'label':'Lorinand representative site' if t==L else 'Caradhras approach '+t,'artwork_site':'Caras Galadhon vicinity' if t==L else 'none adopted','owner':'Lorinand' if t==L else 'Independent','initial_occupation':'Lorinand' if t==L else 'Independent','settlement':'none','classification':'GAMEPLAY_ASSUMPTION','site_evidence':'N09 Silvan contingent; representative woodland site not attested SA capital' if t==L else 'N05 named pass; exact route unknown','control_evidence':'trial site/control only; no historical boundary','sa3429_terrain':'UNKNOWN','economic_allocation':'UNALLOCATED','artwork_screen':x['artwork_screen']})
    for e in proposed:
        a,b=e['a'],e['b'];pair=edge(a,b)
        if not pair<=reach:e['status']='WITHHELD_DISCONNECTED';continue
        e['status']='EXERCISE_ONLY'
        m['routes'].append({'a':a,'b':b,'mode':e['mode'],'source_artwork':'Native reviewed provisional route','sa3429_evidence':'N05 broad named pass only' if pair in pass_edges else 'UNKNOWN','classification':'GAMEPLAY_ASSUMPTION','permission':'EXERCISE_ONLY','notes':'No historical road, crossing date or capacity established'})
    assert m['tiles'][:533]==old['tiles'] and m['routes'][:1212]==old['routes']
    assert len({t['id'] for t in m['tiles']})==len(m['tiles'])
    assert len({edge(e['a'],e['b']) for e in m['routes']})==len(m['routes'])
    for e in m['routes'][1212:]:assert abs(math.dist(xy(e['a']),xy(e['b']))-d)<.001
    # Base map does not authorize an Anduin crossing at Lorinand.
    optional={'a':WEST,'b':EAST,'mode':'river_crossing','source_artwork':'Visually reviewed later river location; no bridge shown','sa3429_evidence':'UNKNOWN exact crossing and capacity','classification':'GAMEPLAY_ASSUMPTION','permission':'EXERCISE_ONLY','notes':'Counterfactual exercise toggle only; not adopted base infrastructure'}
    m['southern_crossing_candidate']={**optional,'permission':'NOT_AUTHORIZED'}
    m['southern_approach_sites']=[{'id':L,'label':'Lorinand representative woodland site','evidence_ref':'N09','status':'EXERCISE_ONLY'},{'id':DW,'label':'Dimrill Stair vicinity','evidence_ref':'N10','status':'GEOGRAPHIC_CANDIDATE_ONLY'},{'id':k(85,55),'label':'Khazad-dum western gate artwork','evidence_ref':'N10','status':'NOT_AUTHORIZED'}]
    # Route alternatives: isolate the old northern departure, then test optional crossing.
    north_edge=edge(IM,k(93,40))
    base=shortest(m,IM,D);assert base
    assert shortest(without(m,{north_edge}),IM,D) is None
    trial=copy.deepcopy(m);trial['routes'].append(optional)
    south=shortest(without(trial,{north_edge}),IM,D);assert south
    assert FORD in [edge(a,b) for a,b in zip(south[1],south[1][1:])]
    assert pass_edges & {edge(a,b) for a,b in zip(south[1],south[1][1:])}
    assert shortest(trial,IM,k(136,80),[k(126,75),k(126,84)]) is None
    # Replay just the new western/southern branch first. Full route may exceed six months.
    local=shortest(without(trial,{north_edge}),IM,L);assert local
    exercise=run(trial,local[1])
    crossing_exercise=run(trial,shortest(trial,WEST,D)[1])
    def desc(r):return {'ticks':r[0],'edges':len(r[1])-1,'nominal_miles':12*(len(r[1])-1),'path':r[1]}
    summary={'tiles':len(m['tiles']),'routes':len(m['routes']),'added_tiles':len(m['tiles'])-533,'added_routes':len(m['routes'])-1212,'review_cells':len(rec),'review_edges':len(review),'base_route':desc(base),'optional_southern_route':desc(south),'local_route':desc(local),'local_exercise':exercise,'crossing_exercise':crossing_exercise,'optional_crossing_required':True,'southern_crossing_base_authorized':False}
    m['scope']='533-cell board plus bounded Caradhras and Lorinand exercise; no southern Anduin crossing in base map'
    for name,data in [('caradhras_map_GAMEPLAY.json',m),('caradhras_optional_crossing_GAMEPLAY.json',trial),('summary.json',summary)]:
        (out/name).write_text(json.dumps(data,indent=2)+'\n')
    for name,rows in [('cells.csv',list(rec.values())),('edges.csv',review)]:
        with (out/name).open('w',newline='') as f:w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    box=(3140,1650,4100,2450);crop=im.crop(box);draw=ImageDraw.Draw(crop)
    def proj(t):a,b=xy(t);return a-box[0],b-box[1]
    for e in m['routes'][1212:]:draw.line([proj(e['a']),proj(e['b'])],fill=(20,150,255),width=2)
    for a,b in zip(south[1],south[1][1:]):draw.line([proj(a),proj(b)],fill=(255,80,40) if edge(a,b)==FORD else (245,30,180),width=3)
    for t in reach&region:
        a,b=proj(t);draw.ellipse((a-2,b-2,a+2,b+2),fill='white')
    crop.save(out/'caradhras_overlay.png')
    z=io.BytesIO();crop.save(z,format='JPEG',quality=85);v=base64.b64encode(z.getvalue()).decode()
    for i in range(0,len(v),3000):print('CARADHRAS_PREVIEW',i//3000,v[i:i+3000])
    print('CARADHRAS_RESULT',json.dumps(summary))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--out',type=Path,default=ROOT/'generated/caradhras');main(a.parse_args().out)
