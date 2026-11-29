"""Candidate road/river marks on the Idraluna T.A.3019 raster, not legal routes.
Image-space tests deliberately abstain on negative results and coastal contacts.
"""
import argparse,csv,json,math,collections,io,base64
from pathlib import Path
from PIL import Image,ImageDraw
from build_idraluna_terrain import main as terrain_main, M, ROOT

def river_ink(rgb):
    r,g,b=rgb
    return r<=85 and g>=75 and b>=75 and g-r>=40 and b-r>=40 and abs(g-b)<=55
def road_ink(rgb):
    return max(rgb)<=80 and max(rgb)-min(rgb)<=25

def line_hits(im,a,b,predicate,band=2,steps=17):
    dx,dy=b[0]-a[0],b[1]-a[1];length=math.hypot(dx,dy)
    if length==0:raise ValueError('zero line')
    nx,ny=-dy/length,dx/length
    votes=[]
    for i in range(steps):
        t=.15+.70*i/(steps-1)
        x,y=a[0]+t*dx,a[1]+t*dy
        votes.append(any(predicate(im.getpixel((round(x+j*nx),round(y+j*ny))))
                         for j in range(-band,band+1)
                         if 0<=round(x+j*nx)<im.width and 0<=round(y+j*ny)<im.height))
    longest=run=0
    for hit in votes:
        run=run+1 if hit else 0;longest=max(longest,run)
    return sum(votes),longest

def segments(a,b,d):
    dx,dy=b[0]-a[0],b[1]-a[1]
    length=math.hypot(dx,dy)
    if abs(length-d)>.001:raise ValueError('not adjacent')
    mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2
    # Side length d/sqrt(3); shared edge perpendicular to centre connector.
    h=d/(2*math.sqrt(3));ux,uy=-dy/length,dx/length
    return (mx-h*ux,my-h*uy),(mx+h*ux,my+h*uy)

def classify(im,a,b,d,ta,tb):
    side=segments(a,b,d)
    rh,rr=line_hits(im,*side,river_ink,band=3)
    dh,dr=line_hits(im,a,b,road_ink,band=2)
    if 'water' in (ta,tb) or 'review' in (ta,tb):
        river='COAST_OR_TERRAIN_REVIEW'
    else:river='RIVER_INK_CANDIDATE' if rh>=11 and rr>=7 else 'NO_STRONG_SIGNAL_UNKNOWN'
    # Text and terrain symbols may mimic road lines; no width, type or bridge inferred.
    road='ROAD_INK_CANDIDATE' if dh>=11 and dr>=7 and 'water' not in (ta,tb) else 'NO_STRONG_SIGNAL_UNKNOWN'
    return river,road,rh,rr,dh,dr

def build(out):
    m=json.loads(M.read_text());im=Image.open(ROOT/m['source_path']).convert('RGB');d=m['center_pitch_px']
    # Reuse the exact terrain screen, not inferred historical terrain.
    terrain_main(out/'terrain')
    with (out/'terrain/opening_terrain_screen.csv').open() as f:nodes={x['id']:x for x in csv.DictReader(f)}
    def xy(k):return tuple(float(nodes[k][x]) for x in ('x_px','y_px'))
    rows=[];box=(2940,2920,6450,4720)
    crop=im.crop(box);crop.thumbnail((1250,1250));sc=crop.width/(box[2]-box[0]);draw=ImageDraw.Draw(crop)
    def project(p):return ((p[0]-box[0])*sc,(p[1]-box[1])*sc)
    with (out/'terrain/opening_edge_screen.csv').open() as f:
        for e in csv.DictReader(f):
            a,b=xy(e['a']),xy(e['b'])
            river,road,rh,rr,dh,dr=classify(im,a,b,d,e['artwork_a'],e['artwork_b'])
            rows.append([e['a'],e['b'],e['artwork_a'],e['artwork_b'],river,road,rh,rr,dh,dr,'UNKNOWN','UNKNOWN','NOT_AUTHORIZED'])
            if river=='RIVER_INK_CANDIDATE':draw.line([project(p) for p in segments(a,b,d)],fill=(255,50,230),width=2)
            if road=='ROAD_INK_CANDIDATE':draw.line([project(a),project(b)],fill=(255,145,0),width=2)
    assert len(rows)==11945 and len({tuple(x[:2]) for x in rows})==len(rows)
    assert all(x[-3:]==['UNKNOWN','UNKNOWN','NOT_AUTHORIZED'] for x in rows)
    with (out/'opening_infrastructure_candidates.csv').open('w',newline='') as f:
        w=csv.writer(f);w.writerow(['a','b','artwork_a','artwork_b','river_artwork_signal','road_artwork_signal','river_hits_17','river_longest_run','road_hits_17','road_longest_run','sa3429_road','sa3429_crossing','legal_movement']);w.writerows(rows)
    crop.save(out/'infrastructure_preview.png')
    summary={'contacts':len(rows),'river_signals':dict(collections.Counter(x[4] for x in rows)),'road_signals':dict(collections.Counter(x[5] for x in rows)),'joint_candidates':sum(x[4]=='RIVER_INK_CANDIDATE' and x[5]=='ROAD_INK_CANDIDATE' for x in rows),'source_sha256':m['source_sha256'],'legal_routes':0}
    (out/'infrastructure_summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('INFRA_SUMMARY',json.dumps(summary))
    b=io.BytesIO();crop.save(b,format='JPEG',quality=75);s=base64.b64encode(b.getvalue()).decode()
    for i in range(0,len(s),3000):print('INFRA_PREVIEW',i//3000,s[i:i+3000])

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'generated/idraluna-infrastructure');build(p.parse_args().out)
