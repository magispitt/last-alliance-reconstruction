"""Build bounded western-bank lower Anduin from registered raster; exercise permissions, not SA geography claims."""
import argparse,csv,json,math,copy,collections,io,base64,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
from build_me1990_mordor import main as local
from build_idraluna_terrain import M,ROOT
from build_idraluna_infrastructure import classify
from build_me1990_branching import k,shortest
from build_me1990_opening_slice import load,P,st
from me1990_banners import make_state,start_month,subsist,scout,skip_unimplemented
from me1990_march import march
POLICY=ROOT/'deliverables/03_ME1990_LOWER_ANDUIN_POLICY_GAMEPLAY.json'
EVIDENCE=ROOT/'deliverables/03_ME1990_EPOCH_GEOGRAPHY_EVIDENCE_DRAFT.csv'
def main(out):
    out.mkdir(parents=True,exist_ok=True);local(out/'local')
    p=json.loads(POLICY.read_text());g=json.loads(M.read_text());old=json.loads((out/'local/mordor_map_GAMEPLAY.json').read_text());m=copy.deepcopy(old)
    im=Image.open(ROOT/g['source_path']).convert('RGB')
    assert hashlib.sha256((ROOT/g['source_path']).read_bytes()).hexdigest()==g['source_sha256']==old['source_sha256']
    with EVIDENCE.open() as f:ev={x['feature_id']:x for x in csv.DictReader(f)}
    with (out/'local/local/screen/opening_terrain_screen.csv').open() as f:nodes={x['id']:x for x in csv.DictReader(f)}
    with (out/'local/local/screen/opening_edge_screen.csv').open() as f:contacts=list(csv.DictReader(f))
    q0,q1,r0,r1=p['bounds'];oldtiles={t['id']:t for t in old['tiles']};oldedges={frozenset((e['a'],e['b'])) for e in old['routes']}
    records={}
    for q in range(q0,q1+1):
        for r in range(r0,r1+1):
            t=k(q,r);lo,hi=p['row_mask'][str(r)];terrain=nodes[t]['ta3019_artwork_screen']
            valid=lo<=q<=hi and (terrain in p['allowed_artwork'] or t in p['reviewed_site_tiles']) and t not in p['withheld']
            records[t]={'id':t,'column':q,'visible_row':r,'artwork_screen':terrain,'inside_mask':lo<=q<=hi,'status':'PRESERVED' if t in oldtiles else 'CANDIDATE' if valid else 'WITHHELD','sa3429_terrain':'UNKNOWN','sa3429_control':'UNKNOWN'}
    def xy(t):return tuple(float(nodes[t][z]) for z in ('x_px','y_px'))
    def allowed(t):
        x=records[t]
        return x['inside_mask'] and (x['artwork_screen'] in p['allowed_artwork'] or t in p['reviewed_site_tiles']) and t not in p['withheld'] and (x['status']=='CANDIDATE' or (t in oldtiles and oldtiles[t]['owner']=='Gondor'))
    d=g['center_pitch_px'];review=[];proposed=[]
    crossing=frozenset(p['trial_tributary_crossing'])
    for e in contacts:
        a,b=e['a'],e['b']
        if not {a,b}<=records.keys():continue
        river,road,rh,rr,dh,dr=classify(im,xy(a),xy(b),d,*[('open' if t in p['reviewed_site_tiles'] else records[t]['artwork_screen']) for t in (a,b)])
        status='PRESERVED' if frozenset((a,b)) in oldedges else 'WITHHELD_MASK_OR_TERRAIN' if not(allowed(a) and allowed(b)) else 'WITHHELD_RIVER_REVIEW' if river!='NO_STRONG_SIGNAL_UNKNOWN' else 'CANDIDATE'
        if frozenset((a,b))==crossing:
            assert status=='WITHHELD_RIVER_REVIEW' and road=='ROAD_INK_CANDIDATE'
            status='CANDIDATE'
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
        m['tiles'].append({'id':t,'column':x['column'],'visible_row':x['visible_row'],'label':'Lower Anduin '+t,'artwork_site':'none adopted','owner':'Gondor','initial_occupation':'Gondor','settlement':'none','classification':'GAMEPLAY_ASSUMPTION','site_evidence':'UNKNOWN','control_evidence':'Exercise-only Gondor control; exact historic boundary unknown','sa3429_terrain':'UNKNOWN','economic_allocation':'UNALLOCATED','artwork_screen':x['artwork_screen']})
    for e in proposed:
        a,b=e['a'],e['b']
        if not {a,b}<=reached:e['status']='WITHHELD_DISCONNECTED';continue
        e['status']='EXERCISE_ONLY'
        m['routes'].append({'a':a,'b':b,'mode':'river_crossing' if frozenset((a,b))==crossing else 'land','source_artwork':'Visually reviewed tributary road/river contact; trial crossing only' if frozenset((a,b))==crossing else 'Manual west-bank mask and raster terrain/river screen; negative is unknown','sa3429_evidence':'UNKNOWN','classification':'GAMEPLAY_ASSUMPTION','permission':'EXERCISE_ONLY','notes':'Generic land cost; no dated road, historic passability or crossing established'})
    assert m['tiles'][:252]==old['tiles'] and m['routes'][:576]==old['routes']
    ids={t['id'] for t in m['tiles']};assert len(ids)==len(m['tiles'])
    assert len({frozenset((e['a'],e['b'])) for e in m['routes']})==len(m['routes'])
    for e in m['routes'][576:]:
        assert {e['a'],e['b']}<=ids and abs(math.dist(xy(e['a']),xy(e['b']))-d)<.001
        assert all(allowed(t) or records[t]['status']=='EXERCISE_ONLY' for t in (e['a'],e['b']))
    sites=[{**x,'evidence_class':ev[x['epoch_ref']]['evidence_class'],'source_url':ev[x['epoch_ref']]['source_url'],'playable_tile':x['id'] in ids} for x in p['sites']]
    assert all(x['playable_tile'] for x in sites)
    port=sites[0]['id'];A=k(119,86);C=k(121,85);B=k(120,85)
    for t in m['tiles'][252:]:
        if t['id']==port:t.update(label='Pelargir',artwork_site='Pelargir',settlement='city',site_evidence='PELARGIR; secondary Appendix B reference; port existence, not walls or garrison')
    m['registered_sites']=old['registered_sites']+sites
    m['water_route_candidates']=[{'from':port,'to':C,'evidence_ref':'ANDUIN_NAV','permission':'NOT_AUTHORIZED','notes':'River navigation attested; no vessel, embarkation, capacity, transit or blockade rule yet'}]
    m['scope']='252-cell opening plus western-bank lower Anduin; new cells economically unallocated'
    m['lower_anduin_policy']=str(POLICY.relative_to(ROOT));m['source_crop']=p['source_crop']
    route=shortest(m,A,port);assert route
    assert any(frozenset((a,b))==crossing for a,b in zip(route[1],route[1][1:]))
    cut=copy.deepcopy(m);cut['routes']=[e for e in cut['routes'] if frozenset((e['a'],e['b']))!=crossing]
    assert shortest(cut,A,port) is None
    assert all(shortest(m,A,t) for t in ids)
    assert shortest(m,A,C,[B]) is None
    assert shortest(m,A,k(136,80),[k(126,75),k(126,84)]) is None
    _,setup,_=load();setup['forage'].update({t:0 for t in ids if t not in setup['forage']})
    for b in setup['banners']:
        if b['id']=='G1':b['baggage']=3
    s=make_state(m,setup);s=start_month(s,{'Good':6,'Evil':1})
    s=subsist(s,'Good',{'G1':'forage','G2':'forage'})
    route_steps=[];spent=0
    for a,b in zip(route[1],route[1][1:]):
        cost=P['edge_ticks'][s.routes[frozenset((a,b))]]
        assert spent+cost<=P['budget_ticks']
        due=(spent+cost+9)//10-(spent+9)//10;spent+=cost
        route_steps.append(st(b,'baggage' if due else None))
    s=scout(s,'Good',{'G1':route_steps[0]['to']});s=march(s,'Good',{'G1':route_steps},P)
    report=s.history[-1][-1]['multi_edge_march']['G1'];assert s.banners['G1'].tile==port and report['ticks']==spent
    summary={'tiles':len(ids),'routes':len(m['routes']),'added_tiles':len(ids)-252,'added_routes':len(m['routes'])-576,'cell_review':dict(collections.Counter(x['status'] for x in records.values())),'edge_review':dict(collections.Counter(x['status'] for x in review)),'sites':sites,'port_route':{'ticks':route[0],'path':route[1]},'march':report,'water_route_candidates':m['water_route_candidates'],'bridge_cut_disconnects':True,'trial_tributary_crossing':p['trial_tributary_crossing'],'tributary_cut_disconnects_port':True}
    (out/'lower_anduin_map_GAMEPLAY.json').write_text(json.dumps(m,indent=2)+'\n')
    for name,rows in [('lower_anduin_cell_review.csv',list(records.values())),('lower_anduin_edge_review.csv',review)]:
        with (out/name).open('w',newline='') as f:w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    x,y,x1,y1=p['source_crop'];crop=im.crop((x,y,x1,y1));draw=ImageDraw.Draw(crop)
    def proj(t):a,b=xy(t);return a-x,b-y
    for e in m['routes']:
        if e['a'] in records or e['b'] in records:draw.line([proj(e['a']),proj(e['b'])],fill=(255,45,180) if frozenset((e['a'],e['b'])) in oldedges else (15,150,255),width=2)
    for t,rec in records.items():
        a,b=proj(t);draw.ellipse((a-2,b-2,a+2,b+2),fill='white' if t in ids else (255,140,30))
    for site in sites:
        a,b=proj(site['id']);draw.ellipse((a-7,b-7,a+7,b+7),outline='yellow',width=3)
    crop.save(out/'lower_anduin_overlay.png')
    z=io.BytesIO();crop.save(z,format='JPEG',quality=83);v=base64.b64encode(z.getvalue()).decode()
    for i in range(0,len(v),3000):print('ANDUIN_PREVIEW',i//3000,v[i:i+3000])
    (out/'lower_anduin_summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('ANDUIN_RESULT',json.dumps(summary))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--out',type=Path,default=ROOT/'generated/lower-anduin');main(a.parse_args().out)
