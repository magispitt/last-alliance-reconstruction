"""Local manoeuvre area from inspected original Idraluna raster; gameplay permission separate from evidence."""
import argparse,csv,json,math,collections,copy,io,base64,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
from build_idraluna_terrain import main as screen,M,ROOT
from build_idraluna_infrastructure import classify,segments
from build_me1990_branching import MAP,shortest,k
from build_me1990_opening_slice import load,P,st
from me1990_banners import make_state,start_month,subsist,scout
from me1990_march import march
POLICY=ROOT/'deliverables/03_ME1990_MANOEUVRE_POLICY_GAMEPLAY.json'
def build(out):
    out.mkdir(parents=True,exist_ok=True)
    p=json.loads(POLICY.read_text());g=json.loads(M.read_text());old=json.loads(MAP.read_text());m=copy.deepcopy(old)
    im=Image.open(ROOT/g['source_path']).convert('RGB')
    assert hashlib.sha256((ROOT/g['source_path']).read_bytes()).hexdigest()==old['source_sha256']==g['source_sha256']
    screen(out/'screen')
    with (out/'screen/opening_terrain_screen.csv').open() as f:nodes={x['id']:x for x in csv.DictReader(f)}
    with (out/'screen/opening_edge_screen.csv').open() as f:contacts=list(csv.DictReader(f))
    q0,q1,r0,r1=p['bounds'];ids={k(q,r) for q in range(q0,q1+1) for r in range(r0,r1+1)}
    bank={};records={};oldids={t['id'] for t in old['tiles']}
    for q in range(q0,q1+1):
        for r in range(r0,r1+1):
            t=k(q,r);b=p['bank_by_row'][str(r)]
            side='west' if q<=b['west_max'] else 'east' if q>=b['east_min'] else 'review'
            bank[t]=side
            terrain=nodes[t]['ta3019_artwork_screen']
            accepted=side!='review' and t not in p['manual_review_exclusions'] and terrain in p['adopt_artwork_classes']
            records[t]={'id':t,'column':q,'visible_row':r,'bank_GAMEPLAY':side,'artwork_screen':terrain,'votes':nodes[t]['votes'],'sa3429_terrain':'UNKNOWN','sa3429_control':'UNKNOWN','status':'PRESERVED' if t in oldids else 'CANDIDATE' if accepted else 'WITHHELD_TERRAIN_OR_BANK'}
    oldedges={frozenset((e['a'],e['b'])) for e in old['routes']}
    d=g['center_pitch_px']
    def xy(t):return tuple(float(nodes[t][z]) for z in ('x_px','y_px'))
    review=[];proposed=[]
    for e in contacts:
        a,b=e['a'],e['b']
        if not {a,b}<=ids:continue
        river,road,rh,rr,dh,dr=classify(im,xy(a),xy(b),d,e['artwork_a'],e['artwork_b'])
        if frozenset((a,b)) in oldedges:status='PRESERVED'
        elif any(records[t]['status'] not in ('CANDIDATE','PRESERVED') or records[t]['artwork_screen'] not in p['adopt_artwork_classes'] or t in p['manual_review_exclusions'] for t in (a,b)):status='WITHHELD_TERRAIN'
        elif bank[a]!=bank[b] or bank[a]=='review':status='WITHHELD_BANK'
        elif river!='NO_STRONG_SIGNAL_UNKNOWN':status='WITHHELD_RIVER_REVIEW'
        else:status='CANDIDATE_SAME_BANK'
        row={'a':a,'b':b,'river_artwork_signal':river,'road_artwork_signal':road,'river_hits':rh,'road_hits':dh,'sa3429_crossing':'UNKNOWN','sa3429_road':'UNKNOWN','status':status}
        review.append(row)
        if status=='CANDIDATE_SAME_BANK':proposed.append(row)
    # Only adopt cells connected to established routes; no isolated game cells.
    reachable=set(oldids)
    while True:
        n=len(reachable)
        for e in proposed:
            if e['a'] in reachable or e['b'] in reachable:reachable.update((e['a'],e['b']))
        if len(reachable)==n:break
    for t,row in sorted(records.items()):
        if row['status']=='CANDIDATE':
            if t not in reachable:row['status']='WITHHELD_DISCONNECTED';continue
            row['status']='EXERCISE_ONLY'
            m['tiles'].append({'id':t,'column':row['column'],'visible_row':row['visible_row'],'label':'Local manoeuvre '+t,'artwork_site':'none adopted','owner':'Gondor','initial_occupation':'Gondor','settlement':'none','classification':'GAMEPLAY_ASSUMPTION','site_evidence':'UNKNOWN','control_evidence':'Exercise-only Gondor assignment; historical boundary unknown','sa3429_terrain':'UNKNOWN','economic_allocation':'UNALLOCATED','artwork_screen':row['artwork_screen'],'bank_GAMEPLAY':bank[t]})
    for e in proposed:
        a,b=e['a'],e['b']
        if not {a,b}<=reachable:e['status']='WITHHELD_DISCONNECTED';continue
        e['status']='EXERCISE_ONLY'
        m['routes'].append({'a':a,'b':b,'mode':'land','source_artwork':'Manual same-bank mask + terrain and river ink screen; negative signal is unknown','sa3429_evidence':'UNKNOWN','classification':'GAMEPLAY_ASSUMPTION','permission':'EXERCISE_ONLY','notes':'Trial land movement cost; no road, historical terrain or dry crossing asserted'})
    m['scope']='47-node original branching routes plus connected local same-bank exercise area; no new Anduin crossing; economy not allocated on added cells'
    m['local_policy']=str(POLICY.relative_to(ROOT));m['source_crop']=p['source_crop']
    assert m['tiles'][:47]==old['tiles'] and m['routes'][:47]==old['routes']
    assert len({t['id'] for t in m['tiles']})==len(m['tiles'])
    assert len({frozenset((e['a'],e['b'])) for e in m['routes']})==len(m['routes'])
    for e in m['routes'][47:]:
        assert abs(math.dist(xy(e['a']),xy(e['b']))-d)<.001
        assert bank[e['a']]==bank[e['b']]!='review'
    A=k(119,86);B=k(120,85);C=k(121,85);I=k(126,84)
    # Test local alternatives without moving around an unapproved river crossing.
    west=shortest(m,A,B,[C]);east=shortest(m,C,I,[k(123,85)])
    assert east and k(123,85) not in east[1]
    assert shortest(m,A,C,[B]) is None
    assert all(shortest(m,A,t['id']) for t in m['tiles'])
    _,setup,_=load();setup['forage'].update({t['id']:0 for t in m['tiles'] if t['id'] not in setup['forage']})
    s=make_state(m,setup);s=start_month(s,{'Good':6,'Evil':1})
    # Independent exercise: G1 starts at Osgiliath, bypasses blocked road junction on east bank.
    s.banners['G1'].tile=C
    s=subsist(s,'Good',{'G1':'forage','G2':'forage'});route=east[1][1:]
    s=scout(s,'Good',{'G1':route[0]})
    orders=[];spent=0
    for a,b in zip(east[1],route):
        cost=P['edge_ticks'][s.routes[frozenset((a,b))]]
        due=(spent+cost+9)//10-(spent+9)//10;spent+=cost
        orders.append(st(b,'baggage' if due else None))
    s=march(s,'Good',{'G1':orders},P)
    assert s.banners['G1'].tile==I and s.history[-1][-1]['multi_edge_march']['G1']['ticks']==east[0]
    summary={'tiles':len(m['tiles']),'routes':len(m['routes']),'added_tiles':len(m['tiles'])-47,'added_routes':len(m['routes'])-47,'local_cell_status':dict(collections.Counter(x['status'] for x in records.values())),'local_contact_status':dict(collections.Counter(x['status'] for x in review)),'east_bypass':{'path':east[1],'ticks':east[0]},'west_path':west[1],'bridge_cut_disconnects':True}
    (out/'manoeuvre_map_GAMEPLAY.json').write_text(json.dumps(m,indent=2)+'\n')
    for name,rows in [('local_cell_review.csv',list(records.values())),('local_edge_review.csv',review)]:
        with (out/name).open('w',newline='') as f:w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    x,y,x1,y1=p['source_crop'];crop=im.crop((x,y,x1,y1));draw=ImageDraw.Draw(crop)
    def proj(t):a,b=xy(t);return a-x,b-y
    for e in m['routes']:
        if e['a'] not in nodes or e['b'] not in nodes:continue
        if e['a'] in ids or e['b'] in ids:draw.line([proj(e['a']),proj(e['b'])],fill=(255,45,180) if frozenset((e['a'],e['b'])) in oldedges else (15,150,255),width=2)
    for t,row in records.items():
        a,b=proj(t);draw.ellipse((a-3,b-3,a+3,b+3),fill=(255,255,255) if row['status'] in ('EXERCISE_ONLY','PRESERVED') else (255,140,30),outline='black')
    crop.save(out/'manoeuvre_overlay.png')
    z=io.BytesIO();crop.save(z,format='JPEG',quality=90);b64=base64.b64encode(z.getvalue()).decode()
    for i in range(0,len(b64),3000):print('MANOEUVRE_PREVIEW',i//3000,b64[i:i+3000])
    (out/'manoeuvre_summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('MANOEUVRE_RESULT',json.dumps(summary))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--out',type=Path,default=ROOT/'generated/manoeuvre');build(a.parse_args().out)
