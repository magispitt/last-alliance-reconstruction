"""Trial Old Forest Road crossing and separate High Pass corridor.
The mountain alignment is deliberately a gameplay traverse, not a mapped historical road.
"""
import argparse,csv,json,copy,math,collections,io,base64
from pathlib import Path
from PIL import Image,ImageDraw
from build_me1990_northern_approach import main as prior,run,N,D
from build_me1990_branching import k,shortest
from build_idraluna_terrain import M,ROOT,SWATCHES
from build_idraluna_infrastructure import classify
from build_me1990_opening_slice import P,st
from me1990_banners import make_state,start_month,subsist,scout
from me1990_march import march
from me1990_winter_siege_replay import reject
IM=k(92,40);W=k(110,39);E=k(111,40)
# Reviewed positions: Rivendell artwork, southern flank of mountain belt,
# western road approach, explicit river edge, prior eastern board.
TRACE=[k(q,40) for q in range(92,98)]+[k(q,39) for q in range(98,111)]+[E,N]
WEST={k(q,r) for r in range(36,41) for q in range(108,111)}|{k(q,41) for q in range(107,110)}
CROSS=frozenset((W,E))
def main(out):
    out.mkdir(parents=True,exist_ok=True);prior(out/'prior')
    old=json.loads((out/'prior/northern_approach_map_GAMEPLAY.json').read_text());m=copy.deepcopy(old)
    assert len(old['tiles'])==499 and len(old['routes'])==1158
    g=json.loads(M.read_text());im=Image.open(ROOT/g['source_path']).convert('RGB');d=g['center_pitch_px']
    with (out/'prior/geometry/idraluna_grid_index.csv').open() as f:nodes={x['id']:x for x in csv.DictReader(f)}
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
    region=set(TRACE)|WEST
    oldids={t['id'] for t in old['tiles']};oldedges={frozenset((e['a'],e['b'])) for e in old['routes']}
    assert region&oldids=={E,N}
    records={t:{'id':t,'artwork_screen':terrain(t),'status':'PRESERVED' if t in oldids else 'WITHHELD','sa3429_terrain':'UNKNOWN','sa3429_control':'UNKNOWN'} for t in sorted(region)}
    with (out/'prior/geometry/idraluna_geometric_contacts.csv').open() as f:
        contacts={frozenset((e['a'],e['b'])) for e in csv.DictReader(f) if {e['a'],e['b']}<=region}
    explicit={frozenset((a,b)) for a,b in zip(TRACE,TRACE[1:])}
    assert explicit<=contacts and CROSS in explicit
    assert all(records[t]['artwork_screen']!='water' for t in TRACE)
    review=[];proposed=[]
    for pair in sorted(contacts,key=lambda x:sorted(x)):
        a,b=sorted(pair)
        river,road,*_=classify(im,xy(a),xy(b),d,*['open' if t==IM else records[t]['artwork_screen'] for t in (a,b)])
        status='WITHHELD';mode=''
        if pair in oldedges:status='PRESERVED'
        elif pair==CROSS:status='CANDIDATE';mode='river_crossing'
        elif pair in explicit:
            status='CANDIDATE'
            # Source gives a named pass, not exact road. Explicit mountain segment only.
            mode='mountain_corridor' if min(int(nodes[a]['column']),int(nodes[b]['column']))>=96 and max(int(nodes[a]['column']),int(nodes[b]['column']))<=108 else 'land'
            if mode=='land':assert river=='NO_STRONG_SIGNAL_UNKNOWN', (a,b,river)
        elif pair<=WEST and not pair&oldids and all(records[t]['artwork_screen'] in ('open','hills','forest') for t in pair) and river=='NO_STRONG_SIGNAL_UNKNOWN':
            status='CANDIDATE';mode='land'
        rec={'a':a,'b':b,'river_signal':river,'road_signal':road,'status':status,'mode':mode};review.append(rec)
        if status=='CANDIDATE':proposed.append(rec)
    reach={E,N}
    while True:
        count=len(reach)
        for e in proposed:
            if {e['a'],e['b']}&reach:reach.update((e['a'],e['b']))
        if count==len(reach):break
    assert set(TRACE)<=reach
    for t,x in records.items():
        if t in oldids or t not in reach:continue
        x['status']='EXERCISE_ONLY'
        q,r=int(nodes[t]['column']),int(nodes[t]['visible_row'])
        m['tiles'].append({'id':t,'column':q,'visible_row':r,'label':'Imladris' if t==IM else 'Western Vales / High Pass '+t,'artwork_site':'Rivendell' if t==IM else 'none adopted','owner':'Imladris' if t==IM else 'Independent','initial_occupation':'Imladris' if t==IM else 'Independent','settlement':'none','classification':'GAMEPLAY_ASSUMPTION','site_evidence':'N03 direct SA assembly; exact cell from later artwork' if t==IM else 'N04/N06/N07 broad geography; exact route unknown','control_evidence':'Imladris site only, boundaries unknown' if t==IM else 'Independent trial unassigned control','sa3429_terrain':'UNKNOWN','economic_allocation':'UNALLOCATED','artwork_screen':x['artwork_screen']})
    for e in proposed:
        a,b=e['a'],e['b'];pair=frozenset((a,b))
        if not pair<=reach:e['status']='WITHHELD_DISCONNECTED';continue
        e['status']='EXERCISE_ONLY';mode=e['mode']
        m['routes'].append({'a':a,'b':b,'mode':mode,'source_artwork':'Native reviewed road/river contact' if pair==CROSS else 'Explicit provisional traverse across mountain belt, no drawn road' if mode=='mountain_corridor' else 'Native reviewed foothills and colour/river screen','sa3429_evidence':'N06 manuscript variant; exact crossing and construction timing unknown' if pair==CROSS else 'N04 named pass; exact alignment unknown' if mode=='mountain_corridor' else 'UNKNOWN exact road and passability','classification':'GAMEPLAY_ASSUMPTION','permission':'EXERCISE_ONLY','notes':'Trial route only; no historical capacity or travel rate adopted'})
    assert m['tiles'][:499]==old['tiles'] and m['routes'][:1158]==old['routes']
    assert len({t['id'] for t in m['tiles']})==len(m['tiles'])
    assert len({frozenset((e['a'],e['b'])) for e in m['routes']})==len(m['routes'])
    assert sum(e['mode']=='river_crossing' for e in m['routes'][1158:])==1
    for e in m['routes'][1158:]:
        assert abs(math.dist(xy(e['a']),xy(e['b']))-d)<.001
    route=shortest(m,IM,N);full=shortest(m,IM,D)
    assert route and full
    assert CROSS in [frozenset((a,b)) for a,b in zip(route[1],route[1][1:])]
    cut=copy.deepcopy(m);cut['routes']=[e for e in cut['routes'] if frozenset((e['a'],e['b']))!=CROSS]
    assert shortest(cut,IM,D) is None
    assert shortest(m,IM,k(136,80),[k(126,75),k(126,84)]) is None
    # Synthetic proxy banner and synthetic forage; this is not the actual Alliance order of battle.
    exercise=run(m,full[1])
    # Blocked mountain reconnaissance must halt before entering that edge.
    dsetup={'classification':'GAMEPLAY_ASSUMPTION','controllers':{'Imladris':'Good','Mordor':'Evil'},'forage':{t['id']:0 for t in m['tiles']},'banners':[{'id':'PASS','faction':'Imladris','tile':k(96,40),'units':{'pass-u':1},'baggage':3}]}
    s=make_state(m,dsetup);dest=k(97,40);s.passage.add(('Imladris',dest));s=start_month(s,{'Good':6,'Evil':1});s=subsist(s,'Good',{'PASS':'baggage'});s=scout(s,'Good',{'PASS':dest})
    blocked=march(s,'Good',{'PASS':[{'to':dest,'scout':'blocked','ration':'baggage'}]},P)
    assert blocked.banners['PASS'].tile==k(96,40) and blocked.history[-1][-1]['multi_edge_march']['PASS']['stop']=='scout_blocked'
    m['western_approach_sites']=[{'id':IM,'label':'Imladris','evidence_ref':'N03','site_status':'EXERCISE_ONLY'},{'id':W,'label':'Old Forest Road west-bank approach','evidence_ref':'N06','site_status':'EXERCISE_ONLY'},{'id':E,'label':'Old Forest Road east-bank approach','evidence_ref':'N06','site_status':'EXERCISE_ONLY'}]
    m['scope']='499-cell board plus bounded western Vales and High Pass trial corridor; no additional economic allocations'
    def describe(r):return {'ticks':r[0],'edges':len(r[1])-1,'nominal_miles':12*(len(r[1])-1),'path':r[1]}
    summary={'tiles':len(m['tiles']),'routes':len(m['routes']),'added_tiles':len(m['tiles'])-499,'added_routes':len(m['routes'])-1158,'review_cells':len(records),'review_edges':len(review),'crossing':next(e for e in review if frozenset((e['a'],e['b']))==CROSS),'imladris_to_east_bank':describe(route),'imladris_to_dagorlad':describe(full),'exercise':exercise,'cut_disconnects':True,'blocked_mountain_scout':True}
    for name,data in [('western_vales_map_GAMEPLAY.json',m),('summary.json',summary)]:
        (out/name).write_text(json.dumps(data,indent=2)+'\n')
    for name,rows in [('cells.csv',list(records.values())),('edges.csv',review)]:
        with (out/name).open('w',newline='') as f:w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    box=(3280,1500,4200,1820);crop=im.crop(box);draw=ImageDraw.Draw(crop)
    def proj(t):a,b=xy(t);return a-box[0],b-box[1]
    for e in m['routes'][1158:]:draw.line([proj(e['a']),proj(e['b'])],fill=(255,80,50) if e['mode']=='river_crossing' else (30,160,255),width=3)
    for a,b in zip(route[1],route[1][1:]):draw.line([proj(a),proj(b)],fill=(250,35,180),width=4)
    for t in reach:
        a,b=proj(t);draw.ellipse((a-2,b-2,a+2,b+2),fill='white')
    crop.save(out/'western_vales_overlay.png')
    z=io.BytesIO();crop.save(z,format='JPEG',quality=85);v=base64.b64encode(z.getvalue()).decode()
    for i in range(0,len(v),3000):print('WEST_PREVIEW',i//3000,v[i:i+3000])
    print('WESTERN_VALES',json.dumps(summary))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--out',type=Path,default=ROOT/'generated/western-vales');main(a.parse_args().out)
