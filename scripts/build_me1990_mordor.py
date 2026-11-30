"""Build bounded Mordor interior from registered raster; exercise permissions, not SA geography claims."""
import argparse,csv,json,math,copy,collections,io,base64,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
from build_me1990_manoeuvre import build as local
from build_idraluna_terrain import M,ROOT
from build_idraluna_infrastructure import classify
from build_me1990_branching import k,shortest
from build_me1990_opening_slice import load,P,st
from me1990_banners import make_state,start_month,subsist,scout,skip_unimplemented
from me1990_march import march
POLICY=ROOT/'deliverables/03_ME1990_MORDOR_POLICY_GAMEPLAY.json'
EVIDENCE=ROOT/'deliverables/03_ME1990_EPOCH_GEOGRAPHY_EVIDENCE_DRAFT.csv'
def main(out):
    out.mkdir(parents=True,exist_ok=True);local(out/'local')
    p=json.loads(POLICY.read_text());g=json.loads(M.read_text());old=json.loads((out/'local/manoeuvre_map_GAMEPLAY.json').read_text());m=copy.deepcopy(old)
    im=Image.open(ROOT/g['source_path']).convert('RGB')
    assert hashlib.sha256((ROOT/g['source_path']).read_bytes()).hexdigest()==g['source_sha256']==old['source_sha256']
    with EVIDENCE.open() as f:ev={x['feature_id']:x for x in csv.DictReader(f)}
    with (out/'local/screen/opening_terrain_screen.csv').open() as f:nodes={x['id']:x for x in csv.DictReader(f)}
    with (out/'local/screen/opening_edge_screen.csv').open() as f:contacts=list(csv.DictReader(f))
    q0,q1,r0,r1=p['bounds'];oldtiles={t['id']:t for t in old['tiles']};oldedges={frozenset((e['a'],e['b'])) for e in old['routes']}
    records={}
    for q in range(q0,q1+1):
        for r in range(r0,r1+1):
            t=k(q,r);lo,hi=p['row_mask'][str(r)];terrain=nodes[t]['ta3019_artwork_screen']
            valid=lo<=q<=hi and terrain in p['allowed_artwork'] and t not in p['withheld']
            records[t]={'id':t,'column':q,'visible_row':r,'artwork_screen':terrain,'inside_mask':lo<=q<=hi,'status':'PRESERVED' if t in oldtiles else 'CANDIDATE' if valid else 'WITHHELD','sa3429_terrain':'UNKNOWN','sa3429_control':'UNKNOWN'}
    def xy(t):return tuple(float(nodes[t][z]) for z in ('x_px','y_px'))
    def allowed(t):
        x=records[t]
        return x['inside_mask'] and x['artwork_screen'] in p['allowed_artwork'] and t not in p['withheld'] and (x['status']=='CANDIDATE' or (t in oldtiles and oldtiles[t]['owner']=='Mordor'))
    d=g['center_pitch_px'];review=[];proposed=[]
    for e in contacts:
        a,b=e['a'],e['b']
        if not {a,b}<=records.keys():continue
        river,road,rh,rr,dh,dr=classify(im,xy(a),xy(b),d,e['artwork_a'],e['artwork_b'])
        status='PRESERVED' if frozenset((a,b)) in oldedges else 'WITHHELD_MASK_OR_TERRAIN' if not(allowed(a) and allowed(b)) else 'WITHHELD_RIVER_REVIEW' if river!='NO_STRONG_SIGNAL_UNKNOWN' else 'CANDIDATE'
        x={'a':a,'b':b,'river_artwork_signal':river,'road_artwork_signal':road,'status':status,'sa3429_road':'UNKNOWN','sa3429_crossing':'UNKNOWN'}
        review.append(x)
        if status=='CANDIDATE':proposed.append(x)
    reached=set(oldtiles)
    while True:
        n=len(reached)
        for e in proposed:
            if {e['a'],e['b']}&reached:reached.update((e['a'],e['b']))
        if len(reached)==n:break
    for t,x in sorted(records.items()):
        if x['status']!='CANDIDATE':continue
        if t not in reached:x['status']='WITHHELD_DISCONNECTED';continue
        x['status']='EXERCISE_ONLY'
        m['tiles'].append({'id':t,'column':x['column'],'visible_row':x['visible_row'],'label':'Mordor interior '+t,'artwork_site':'none adopted','owner':'Mordor','initial_occupation':'Mordor','settlement':'none','classification':'GAMEPLAY_ASSUMPTION','site_evidence':'UNKNOWN','control_evidence':'Exercise-only Mordor control; exact historic boundary unknown','sa3429_terrain':'UNKNOWN','economic_allocation':'UNALLOCATED','artwork_screen':x['artwork_screen']})
    for e in proposed:
        a,b=e['a'],e['b']
        if not {a,b}<=reached:e['status']='WITHHELD_DISCONNECTED';continue
        e['status']='EXERCISE_ONLY'
        m['routes'].append({'a':a,'b':b,'mode':'land','source_artwork':'Manual interior mask and raster terrain/river screen; negative is unknown','sa3429_evidence':'UNKNOWN','classification':'GAMEPLAY_ASSUMPTION','permission':'EXERCISE_ONLY','notes':'Generic land cost; no dated road, historic passability or crossing established'})
    assert m['tiles'][:89]==old['tiles'] and m['routes'][:141]==old['routes']
    ids={t['id'] for t in m['tiles']};assert len(ids)==len(m['tiles'])
    assert len({frozenset((e['a'],e['b'])) for e in m['routes']})==len(m['routes'])
    for e in m['routes'][141:]:
        assert {e['a'],e['b']}<=ids and abs(math.dist(xy(e['a']),xy(e['b']))-d)<.001
        assert records[e['a']]['artwork_screen'] in p['allowed_artwork'] and records[e['b']]['artwork_screen'] in p['allowed_artwork']
    sites=[{**x,'evidence_class':ev[x['epoch_ref']]['evidence_class'],'source_url':ev[x['epoch_ref']]['source_url'],'playable_tile':x['id'] in ids} for x in p['sites']]
    assert not sites[0]['playable_tile'] and sites[1]['playable_tile']
    m['registered_sites']=sites;m['scope']='89-cell opening plus bounded Mordor interior; added cells economically unallocated';m['mordor_policy']=str(POLICY.relative_to(ROOT));m['source_crop']=p['source_crop']
    B=k(136,80);N=sites[1]['id'];A=k(119,86)
    route=shortest(m,B,N);assert route
    assert all(shortest(m,B,t) for t in ids)
    # Neither additional interior land nor southern route bypasses both original gates.
    assert shortest(m,A,B,[k(126,75),k(126,84)]) is None
    alternate=shortest(m,B,N,[route[1][1]]);assert alternate
    # Test a real move along an interior path within one monthly budget. Reuse same phase force, trial baggage 3.
    _,setup,_=load();setup['forage'].update({t:0 for t in ids if t not in setup['forage']})
    for b in setup['banners']:
        if b['id']=='M2':b['baggage']=3
    s=make_state(m,setup);s=start_month(s,{'Good':1,'Evil':6})
    s=subsist(s,'Evil',{'M1':'baggage','M2':'forage'})
    route_steps=[];spent=0
    for a,b in zip(route[1],route[1][1:]):
        cost=P['edge_ticks'][s.routes[frozenset((a,b))]]
        if spent+cost>P['budget_ticks']:break
        due=(spent+cost+9)//10-(spent+9)//10;spent+=cost
        route_steps.append(st(b,'baggage' if due else None))
    s=scout(s,'Evil',{'M2':route_steps[0]['to']});s=march(s,'Evil',{'M2':route_steps},P)
    report=s.history[-1][-1]['multi_edge_march']['M2'];assert s.banners['M2'].tile==route_steps[-1]['to'] and report['ticks']==spent
    summary={'tiles':len(ids),'routes':len(m['routes']),'added_tiles':len(ids)-89,'added_routes':len(m['routes'])-141,'cell_review':dict(collections.Counter(x['status'] for x in records.values())),'edge_review':dict(collections.Counter(x['status'] for x in review)),'sites':sites,'nurn_route':{'ticks':route[0],'path':route[1]},'alternate':{'ticks':alternate[0],'path':alternate[1]},'march':report,'destination_reached':s.banners['M2'].tile==N}
    (out/'mordor_map_GAMEPLAY.json').write_text(json.dumps(m,indent=2)+'\n')
    for name,rows in [('mordor_cell_review.csv',list(records.values())),('mordor_edge_review.csv',review)]:
        with (out/name).open('w',newline='') as f:w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    x,y,x1,y1=p['source_crop'];crop=im.crop((x,y,x1,y1));draw=ImageDraw.Draw(crop)
    def proj(t):a,b=xy(t);return a-x,b-y
    for e in m['routes']:
        if e['a'] in records or e['b'] in records:draw.line([proj(e['a']),proj(e['b'])],fill=(255,45,180) if frozenset((e['a'],e['b'])) in oldedges else (15,150,255),width=2)
    for t,rec in records.items():
        a,b=proj(t);draw.ellipse((a-2,b-2,a+2,b+2),fill='white' if t in ids else (255,140,30))
    for site in sites:
        a,b=proj(site['id']);draw.ellipse((a-7,b-7,a+7,b+7),outline='yellow',width=3)
    crop.save(out/'mordor_overlay.png')
    z=io.BytesIO();crop.save(z,format='JPEG',quality=83);v=base64.b64encode(z.getvalue()).decode()
    for i in range(0,len(v),3000):print('MORDOR_PREVIEW',i//3000,v[i:i+3000])
    (out/'mordor_summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('MORDOR_RESULT',json.dumps(summary))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--out',type=Path,default=ROOT/'generated/mordor');main(a.parse_args().out)
