"""Screen T.A. 3019 artwork using source legend swatches; not a historical or legal map."""
import argparse,csv,json,hashlib,math,collections,io,base64
from pathlib import Path
from PIL import Image,ImageDraw
from build_idraluna_grid_20261129 import generate
ROOT=Path(__file__).resolve().parents[1]
M=ROOT/'research/reference/idraluna/IDRALUNA_12MI_GRID_MANIFEST.json'
# Observed source legend preview 338 x 1600, original crop 510 x 2410.
# Sample the solid swatch interior around its sides, excluding symbol at centre.
SWATCHES={'open':820,'forest':872,'wetland':925,'mountain':979,'water':1030,'hills':1083,'tundra':1134,'desolation':1187}
# Bounding rectangle selected from visually inspected source crop; no political meaning.
BOUNDS=(80,176,69,110)
def main(out):
    m=json.loads(M.read_text());im=Image.open(ROOT/m['source_path']).convert('RGB')
    out.mkdir(parents=True,exist_ok=True);generate(out/'geometry')
    palette={}
    for name,y in SWATCHES.items():
        x0=round(43*510/338);y0=2550+round(y*2410/1600)
        px=[im.getpixel((x0+dx,y0+dy)) for dx in (-17,-14,14,17) for dy in (-5,0,5)]
        palette[name]=list(collections.Counter(px).most_common(1)[0][0])
    print('RAW_PALETTE',json.dumps(palette))
    for x in (45,55,65,75,85):
        runs=[];start=3500;prev=im.getpixel((x,start))
        for y in range(start+1,4950):
            cur=im.getpixel((x,y))
            if cur!=prev:
                if y-start>=8 and max(prev)<250 and min(prev)>8: runs.append((start,y-1,prev))
                start=y;prev=cur
        print('LEGEND_SCAN',x,json.dumps(runs))
    assert len({tuple(v) for v in palette.values()})==8
    print('PALETTE',json.dumps(palette))
    with (out/'geometry/idraluna_grid_index.csv').open() as f: nodes=list(csv.DictReader(f))
    q0,q1,r0,r1=BOUNDS
    selected=[n for n in nodes if q0<=int(n['column'])<=q1 and r0<=int(n['visible_row'])<=r1]
    assert len(selected)==97*42
    result={}
    # 24 off-centre samples; intentionally abstain on mixed/uncertain colours.
    offsets=[(dx,dy) for dx in (-14,-9,0,9,14) for dy in (-13,-8,8,13) if abs(dx)+abs(dy)<28]
    for n in selected:
        x,y=float(n['x_px']),float(n['y_px'])
        votes=collections.Counter()
        for dx,dy in offsets:
            rgb=im.getpixel((round(x+dx),round(y+dy)))
            ds=sorted((math.dist(rgb,v),k) for k,v in palette.items())
            if ds[0][0]<=33 and ds[1][0]-ds[0][0]>=9:votes[ds[0][1]]+=1
        ranked=votes.most_common()
        best,count=ranked[0] if ranked else ('review',0)
        second=ranked[1][1] if len(ranked)>1 else 0
        if count/len(offsets)<.55 or (count-second)/len(offsets)<.25 or n['overlay_review'] or n['border_clipped']=='1':best='review'
        result[n['id']]={'id':n['id'],'x_px':n['x_px'],'y_px':n['y_px'],'ta3019_artwork_screen':best,'votes':count,'sample_count':len(offsets),'second_votes':second,'sa3429_terrain':'UNKNOWN','sa3429_control':'UNKNOWN','evidence':'RASTER_COLOR_SCREEN_NOT_MANUAL_VALIDATION'}
    fields=list(next(iter(result.values())))
    with (out/'opening_terrain_screen.csv').open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(result.values())
    counts=collections.Counter(n['ta3019_artwork_screen'] for n in result.values())
    edges=[]
    with (out/'geometry/idraluna_geometric_contacts.csv').open() as f:
        for e in csv.DictReader(f):
            if e['a'] not in result or e['b'] not in result:continue
            a,b=(result[k]['ta3019_artwork_screen'] for k in ('a','b'))
            flag='REVIEW_TERRAIN' if 'review' in (a,b) else 'WATER_CONTACT' if 'water' in (a,b) else 'MOUNTAIN_CONTACT' if 'mountain' in (a,b) else 'OTHER_CONTACT'
            edges.append((e['a'],e['b'],a,b,flag,'UNKNOWN','UNKNOWN','NOT_AUTHORIZED'))
    with (out/'opening_edge_screen.csv').open('w',newline='') as f:
        w=csv.writer(f);w.writerow(['a','b','artwork_a','artwork_b','terrain_review_flag','river_crossing','road','legal_movement']);w.writerows(edges)
    assert sum(counts.values())==len(selected) and all(n['sa3429_control']=='UNKNOWN' for n in result.values())
    assert all(e[-1]=='NOT_AUTHORIZED' for e in edges)
    # Diagnostic crop coloured dots, no changes to source.
    box=(2940,2920,6450,4720);crop=im.crop(box);crop.thumbnail((1250,1250));s=crop.width/(box[2]-box[0]);draw=ImageDraw.Draw(crop)
    for n in result.values():
        x=(float(n['x_px'])-box[0])*s;y=(float(n['y_px'])-box[1])*s
        col=tuple(palette[n['ta3019_artwork_screen']]) if n['ta3019_artwork_screen']!='review' else (255,0,255)
        draw.ellipse((x-2,y-2,x+2,y+2),fill=col,outline=(0,0,0))
    crop.save(out/'opening_screen_preview.png')
    b=io.BytesIO();crop.save(b,format='JPEG',quality=78);st=base64.b64encode(b.getvalue()).decode()
    for i in range(0,len(st),3000):print('SCREEN_CHUNK',i//3000,st[i:i+3000])
    summary={'palette':palette,'bounds':BOUNDS,'tiles':len(selected),'counts':dict(counts),'contacts':len(edges),'flags':dict(collections.Counter(e[4] for e in edges)),'legal_routes':0,'source_sha256':m['source_sha256']}
    (out/'screen_summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('SCREEN_SUMMARY',json.dumps(summary))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'generated/idraluna-terrain');main(p.parse_args().out)
