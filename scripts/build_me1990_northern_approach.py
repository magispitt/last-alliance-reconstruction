"""Bounded east-bank approach from Dagorlad to Old Forest Road.
All new territory/control and legal edges are exercise-only, not measured SA boundaries.
"""
import argparse,csv,json,math,copy,collections,io,base64
from pathlib import Path
from PIL import Image,ImageDraw
from build_me1990_lower_anduin import main as prior
from build_idraluna_grid_20261129 import generate
from build_idraluna_terrain import M,ROOT,SWATCHES
from build_idraluna_infrastructure import classify
from build_me1990_branching import k,shortest
from build_me1990_opening_slice import P,st
from me1990_banners import make_state,start_month,subsist,scout,skip_unimplemented
from me1990_march import march
from me1990_winter_siege_replay import reject
D=k(128,72);N=k(112,40)
# Manually inspected native east-bank strip, deliberately excluding crossings.
# Bounds are exercise design choices, not historical political borders.
BANDS=[(39,43,111,115),(44,49,111,115),(50,55,109,113),(56,58,108,113),
       (59,63,113,119),(64,67,117,123),(68,70,121,129),(71,72,126,129)]
def run(m,route):
    q=copy.deepcopy(m);q['year']=3434
    d={'classification':'GAMEPLAY_ASSUMPTION','controllers':{'Gondor':'Good','Mordor':'Evil'},
       'forage':{t['id']:4 if t['id'] in route else 0 for t in m['tiles']},
       'banners':[{'id':'TEST','faction':'Gondor','tile':route[0],'units':{'test-u':1},'baggage':1}]}
    s=make_state(q,d)
    s=start_month(s,{'Good':6,'Evil':1})
    reject(s,subsist,'Good',{'TEST':'forage'})
    s=subsist(s,'Good',{'TEST':'baggage'});s=scout(s,'Good',{'TEST':route[1]})
    denied=march(s,'Good',{'TEST':[st(route[1],'forage')]},P)
    assert denied.history[-1][-1]['multi_edge_march']['TEST']['stop']=='neutral_permission'
    s=make_state(q,d);s.passage.update(('Gondor',t) for t in route)
    s=start_month(s,{'Good':6,'Evil':1})
    reject(s,subsist,'Good',{'TEST':'forage'})
    s.supply.update(('Gondor',t) for t in route)
    initial=copy.deepcopy(s.control)
    months=[]
    while s.banners['TEST'].tile!=route[-1]:
        assert len(months)<6
        i=route.index(s.banners['TEST'].tile);remaining=route[i:]
        s=subsist(s,'Good',{'TEST':'forage'});s=scout(s,'Good',{'TEST':remaining[1]})
        spent=0;steps=[]
        for a,b in zip(remaining,remaining[1:]):
            cost=P['edge_ticks'][s.routes[frozenset((a,b))]]
            due=(spent+cost+9)//10-(spent+9)//10;spent+=cost
            steps.append(st(b,'forage' if due else None))
        s=march(s,'Good',{'TEST':steps},P)
        report=s.history[-1][-1]['multi_edge_march']['TEST']
        assert report['stop'] in ('completed','time_exhausted') and len(report['visited'])>1
        months.append(report)
        while s.actor=='Good':s=skip_unimplemented(s,'Good')
        s=subsist(s,'Evil',{});s=scout(s,'Evil',{});s=march(s,'Evil',{},P)
        while s.actor=='Evil':s=skip_unimplemented(s,'Evil')
        if s.banners['TEST'].tile!=route[-1]:s=start_month(s,{'Good':6,'Evil':1})
    assert s.control==initial and s.banners['TEST'].strength==1
    return {'months':len(months),'marches':months,'passage_denied_without_treaty':True,'forage_denied_with_passage_only':True,'no_control_change':True}
def main(out):
    out.mkdir(parents=True,exist_ok=True);prior(out/'prior')
    m=json.loads((out/'prior/lower_anduin_map_GAMEPLAY.json').read_text());old=copy.deepcopy(m)
    assert len(old['tiles'])==301 and len(old['routes'])==674
    g=json.loads(M.read_text());generate(out/'geometry')
    im=Image.open(ROOT/g['source_path']).convert('RGB');d=g['center_pitch_px']
    palette={name:im.getpixel(pt) for name,pt in SWATCHES.items()}
    with (out/'geometry/idraluna_grid_index.csv').open() as f:nodes={x['id']:x for x in csv.DictReader(f)}
    def xy(t):return tuple(float(nodes[t][z]) for z in ('x_px','y_px'))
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
    oldids={t['id'] for t in old['tiles']}
    region={k(q,r) for r0,r1,q0,q1 in BANDS for r in range(r0,r1+1) for q in range(q0,q1+1)}
    assert D in region and N in region and D in oldids
    records={t:{'id':t,'artwork_screen':terrain(t),'status':'PRESERVED' if t in oldids else 'CANDIDATE','sa3429_control':'UNKNOWN'} for t in sorted(region)}
    allowed={t for t,x in records.items() if x['artwork_screen'] in ('open','hills','forest') and t not in oldids}|{D}
    review=[];proposed=[]
    with (out/'geometry/idraluna_geometric_contacts.csv').open() as f:
        for e in csv.DictReader(f):
            a,b=e['a'],e['b']
            if not {a,b}<=region:continue
            river,road,*_=classify(im,xy(a),xy(b),d,records[a]['artwork_screen'],records[b]['artwork_screen'])
            status='WITHHELD' if not {a,b}<=allowed or river!='NO_STRONG_SIGNAL_UNKNOWN' else 'CANDIDATE'
            x={'a':a,'b':b,'river_signal':river,'road_signal':road,'status':status};review.append(x)
            if status=='CANDIDATE':proposed.append(x)
    reach={D}
    while True:
        n=len(reach)
        for e in proposed:
            if {e['a'],e['b']}&reach:reach.update((e['a'],e['b']))
        if n==len(reach):break
    for t,x in records.items():
        if t in oldids:continue
        if t not in reach:x['status']='WITHHELD';continue
        x['status']='EXERCISE_ONLY';q,r=int(nodes[t]['column']),int(nodes[t]['visible_row'])
        m['tiles'].append({'id':t,'column':q,'visible_row':r,'label':'Eastern Anduin approach '+t,'artwork_site':'none adopted','owner':'Independent','initial_occupation':'Independent','settlement':'none','classification':'GAMEPLAY_ASSUMPTION','site_evidence':'N07 broad corridor; exact location unknown','control_evidence':'Independent is trial unassigned local control, not an attested polity','sa3429_terrain':'UNKNOWN','economic_allocation':'UNALLOCATED','artwork_screen':x['artwork_screen']})
    for e in proposed:
        a,b=e['a'],e['b']
        if not {a,b}<=reach:e['status']='WITHHELD_DISCONNECTED';continue
        e['status']='EXERCISE_ONLY'
        m['routes'].append({'a':a,'b':b,'mode':'land','source_artwork':'Native crop reviewed east-bank strip; conservative colour and river-ink screen','sa3429_evidence':'N07 broad corridor only; UNKNOWN exact road and passability','classification':'GAMEPLAY_ASSUMPTION','permission':'EXERCISE_ONLY','notes':'No river crossing adopted; negative raster screen is not proof of dry contact'})
    assert m['tiles'][:301]==old['tiles'] and m['routes'][:674]==old['routes']
    assert len({t['id'] for t in m['tiles']})==len(m['tiles'])
    assert len({frozenset((e['a'],e['b'])) for e in m['routes']})==len(m['routes'])
    assert N in reach
    assert shortest(m,N,D)
    assert shortest(m,N,k(136,80),[k(126,75),k(126,84)]) is None
    for e in m['routes'][674:]:
        assert abs(math.dist(xy(e['a']),xy(e['b']))-d)<.001
    m['northern_approach_candidates']=[{'id':N,'label':'Eastern approach to Old Forest Road crossing','evidence_ref':'N06','permission':'NOT_AUTHORIZED_CROSSING','notes':'Representative staging tile east of river; exact crossing edge and epoch unknown'},
        {'id':k(102,54),'label':'Lorien artwork vicinity','evidence_ref':'N09','permission':'NOT_AUTHORIZED','notes':'West bank; register separately after review, no claim of SA capital hex'},
        {'id':k(114,53),'label':'Amon Lanc vicinity','evidence_ref':'N08','permission':'NOT_AUTHORIZED','notes':'Later Dol Guldur artwork; no SA fortress or Oropher capital inferred'}]
    m['scope']='301-cell opening plus bounded eastern Anduin approach; added cells economically unallocated'
    route=shortest(m,N,D);exercise=run(m,route[1])
    summary={'tiles':len(m['tiles']),'routes':len(m['routes']),'added_tiles':len(m['tiles'])-301,'added_routes':len(m['routes'])-674,'review_cells':len(records),'review_edges':len(review),'route':{'from':N,'to':D,'ticks':route[0],'edges':len(route[1])-1,'nominal_miles':12*(len(route[1])-1),'path':route[1]},'exercise':exercise,'new_crossings':0}
    for name,data in [('northern_approach_map_GAMEPLAY.json',m),('summary.json',summary)]:
        (out/name).write_text(json.dumps(data,indent=2)+'\n')
    for name,rows in [('cells.csv',list(records.values())),('edges.csv',review)]:
        with (out/name).open('w',newline='') as f:w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    box=(3890,1590,4870,3210);crop=im.crop(box);draw=ImageDraw.Draw(crop)
    def proj(t):a,b=xy(t);return a-box[0],b-box[1]
    for e in m['routes'][674:]:draw.line([proj(e['a']),proj(e['b'])],fill=(20,155,255),width=2)
    for a,b in zip(route[1],route[1][1:]):draw.line([proj(a),proj(b)],fill=(240,30,180),width=4)
    for t in reach:
        a,b=proj(t);draw.ellipse((a-2,b-2,a+2,b+2),fill='white')
    crop.save(out/'northern_approach_overlay.png')
    z=io.BytesIO();crop.save(z,format='JPEG',quality=80);v=base64.b64encode(z.getvalue()).decode()
    for i in range(0,len(v),3000):print('NORTH_ROUTE_PREVIEW',i//3000,v[i:i+3000])
    print('NORTHERN_APPROACH',json.dumps(summary))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--out',type=Path,default=ROOT/'generated/northern-approach');main(a.parse_args().out)
