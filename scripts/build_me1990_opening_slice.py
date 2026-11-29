"""Geometry-linked 3429 corridor exercise. NOT a complete SA3429 route reconstruction."""
import json,math,hashlib,csv,argparse
from pathlib import Path
from PIL import Image,ImageDraw
from me1990_banners import make_state,start_month,subsist,scout,skip_unimplemented
from me1990_march import march
from me1990_battles import begin,resolve,close_battle_phase
ROOT=Path(__file__).resolve().parents[1]
MAP=ROOT/'deliverables/03_ME1990_REAL_OPENING_SLICE_GAMEPLAY.json'
SETUP=ROOT/'deliverables/05_ME1990_REAL_OPENING_SLICE_EXERCISE.json'
MANIFEST=ROOT/'research/reference/idraluna/IDRALUNA_12MI_GRID_MANIFEST.json'
P={'classification':'GAMEPLAY_ASSUMPTION','budget_ticks':30,'ration_interval_ticks':10,'edge_ticks':{'land':2,'river_crossing':4,'mountain_corridor':6,'fortified_gateway':4}}
def load():
    return tuple(json.loads(p.read_text()) for p in (MAP,SETUP,MANIFEST))
def validate(m,d,g):
    p=ROOT/g['source_path'];assert hashlib.sha256(p.read_bytes()).hexdigest()==g['source_sha256']==m['source_sha256']
    assert m['center_spacing_miles']==g['center_spacing_miles']==12
    pitch,c,ox,oy=(g[k] for k in ('center_pitch_px','column_pitch_px','origin_x_px','origin_y_px'))
    nodes=m['tiles'];ids=[t['id'] for t in nodes];assert len(ids)==len(set(ids))==20
    pos={}
    for t in nodes:
        q,r=t['column'],t['visible_row'];assert t['id']==f'I2026-C{q:03d}-R{r:03d}'
        pos[t['id']]=(ox+q*c,oy+(r-q%2/2)*pitch)
        assert 0<=pos[t['id']][0]<g['source_size'][0] and 0<=pos[t['id']][1]<g['source_size'][1]
        assert t['classification']=='GAMEPLAY_ASSUMPTION' and t['sa3429_terrain']=='UNKNOWN' and t['economic_allocation']=='UNALLOCATED'
    assert len(m['routes'])==19
    for i,e in enumerate(m['routes']):
        assert (e['a'],e['b'])==(ids[i],ids[i+1])
        assert abs(math.dist(pos[e['a']],pos[e['b']])-pitch)<1e-6
        assert e['permission']=='EXERCISE_ONLY'
    assert [t['label'] for t in nodes if t['settlement']!='none']==['Minas Anor','Osgiliath','Minas Ithil','Barad-dûr']
    assert sum(e['mode']=='river_crossing' for e in m['routes'])==1
    assert m['routes'][1]['sa3429_evidence'].endswith('56346')
    s=make_state(m,d)
    with (ROOT/'deliverables/02_phase_starting_contingents_GAMEPLAY.csv').open() as f:
        rows=[r for r in csv.DictReader(f) if r['preset']=='Central' and r['phase_year']=='3429' and r['inclusion_mode']=='core' and r['faction'] in s.controllers]
    assert {r['faction']:int(r['sp_scale_1000']) for r in rows}=={f:sum(b.strength for b in s.banners.values() if b.faction==f) for f in s.controllers}
    return pos
def st(to,ration=None):return {'to':to,'ration':ration,'scout':'clear'}
def run(m,d):
    ids=[t['id'] for t in m['tiles']];s=make_state(m,d)
    s=start_month(s,{'Good':6,'Evil':1})
    s=subsist(s,'Good',{'G1':'forage','G2':'forage'});s=scout(s,'Good',{'G1':ids[1]})
    s=march(s,'Good',{'G1':[st(ids[i],'baggage' if i in (1,5) else None) for i in range(1,8)]},P)
    report=s.history[-1][-1]['multi_edge_march']['G1']
    assert report['visited']==ids[:8] and report['ticks']==20 and report['ration_slots']==2 and s.banners['G1'].tile==ids[7]
    while s.actor=='Good':s=skip_unimplemented(s,'Good')
    s=subsist(s,'Evil',{'M1':'baggage','M2':'forage'});s=scout(s,'Evil',{'M1':ids[9]})
    s=march(s,'Evil',{'M1':[st(ids[9],'baggage'),st(ids[8],'baggage'),st(ids[7])]},P)
    enemy=s.history[-1][-1]['multi_edge_march']['M1']
    assert enemy['stop']=='contact_pending' and enemy['ticks']==18 and s.contacts=={'M1':ids[7]} and s.banners['M1'].tile==ids[8]
    s=begin(s,'Evil','corridor-field-1',ids[7],'ABSTRACT')
    def result(survivors,permanent):return {'survivors':survivors,'permanent':permanent,'temporary':0}
    s=resolve(s,'Evil','corridor-field-1',{'M1-u':result(3,1),'G1-u':result(11,1),'G2-u':result(10,0)},'defender')
    s=close_battle_phase(s,'Evil')
    while s.actor=='Evil':s=skip_unimplemented(s,'Evil')
    assert s.calendar.month==2 and s.control[ids[7]]=='Gondor'
    assert sum(b.strength for b in s.banners.values())==26 and sum(s.permanent_losses.values())==2
    return {'good_march':report,'evil_march':enemy,'active_sp':26,'permanent_loss_sp':2,'minas_ithil_control':s.control[ids[7]],'next_month':s.calendar.month}
def main(out):
    m,d,g=load();pos=validate(m,d,g);result=run(m,d);out.mkdir(parents=True,exist_ok=True)
    im=Image.open(ROOT/g['source_path']).convert('RGB');x,y,x1,y1=m['source_crop'];im=im.crop((x,y,x1,y1));draw=ImageDraw.Draw(im)
    proj=lambda k:(pos[k][0]-x,pos[k][1]-y)
    for e in m['routes']:draw.line((proj(e['a']),proj(e['b'])),fill=(255,40,170),width=3)
    for t in m['tiles']:
        a,b=proj(t['id']);draw.ellipse((a-4,b-4,a+4,b+4),outline='white',fill=(40,80,210) if t['owner']=='Gondor' else (220,65,40))
    im.save(out/'opening_corridor_overlay.png')
    (out/'opening_corridor_replay.json').write_text(json.dumps(result,indent=2)+'\n')
    print('CORRIDOR_RESULT',json.dumps(result))
    import io,base64
    b=io.BytesIO();im.save(b,format='JPEG',quality=90);v=base64.b64encode(b.getvalue()).decode()
    for i in range(0,len(v),3000):print('CORRIDOR_PREVIEW',i//3000,v[i:i+3000])
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'generated/real-opening');main(p.parse_args().out)
