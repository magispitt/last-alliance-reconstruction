"""Generate a reproducible geometry-only index and undirected geometric contacts.
No historical land/sea, settlement, political, edge passability or supply classification.
"""
import argparse,csv,hashlib,json,math,statistics
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
M=ROOT/'research/reference/idraluna/IDRALUNA_12MI_GRID_MANIFEST.json'
def generate(out):
    m=json.loads(M.read_text());p=ROOT/m['source_path']
    assert p.stat().st_size==m['source_bytes']
    assert hashlib.sha256(p.read_bytes()).hexdigest()==m['source_sha256']
    with Image.open(p) as raw:
        raw.verify()
    im=Image.open(p).convert('RGB');w,h=im.size
    assert [w,h]==m['source_size']
    d,c,ox,oy=(m[k] for k in ('center_pitch_px','column_pitch_px','origin_x_px','origin_y_px'))
    rad=d/math.sqrt(3)
    assert abs(c/d-math.sqrt(3)/2)<1e-8
    assert abs(d/m['prior_scaled_pitch_px']-1)<.001
    nodes={}
    for q in range(math.floor(-ox/c)-1,math.ceil((w-ox)/c)+1):
        visible=[]
        for r in range(math.floor(-oy/d)-2,math.ceil((h-oy)/d)+2):
            x=ox+q*c;y=oy+(r+(q%2)/2)*d
            if 0<=x<w and 0<=y<h:visible.append((r,x,y))
        for row,(r,x,y) in enumerate(visible):
            clipped=x-rad<0 or x+rad>=w or y-d/2<0 or y+d/2>=h
            masks=[z['label'] for z in m['obscuration_rects_px'] if x+rad>=z['rect'][0] and x-rad<=z['rect'][2] and y+d/2>=z['rect'][1] and y-d/2<=z['rect'][3]]
            # Raster color observation only; no class inferred from a sampled pixel.
            rgb=[im.getpixel((xx,yy)) for xx in range(max(0,round(x)-3),min(w,round(x)+4)) for yy in range(max(0,round(y)-3),min(h,round(y)+4))]
            median=[int(statistics.median(z)) for z in zip(*rgb)]
            nodes[q,r]={'id':f'I2026-C{q:03d}-R{row:03d}','column':q,'visible_row':row,'lattice_row':r,'x_px':round(x,4),'y_px':round(y,4),'border_clipped':int(clipped),'overlay_review':';'.join(masks),'raster_sample_r':median[0],'raster_sample_g':median[1],'raster_sample_b':median[2],'terrain_status':'UNCLASSIFIED','sa3429_status':'UNASSIGNED'}
    assert len(nodes)==m['reconstructed_center_count']==22347
    assert len({x['id'] for x in nodes.values()})==len(nodes)
    assert len({q for q,r in nodes})==191
    assert sum(n['border_clipped'] for n in nodes.values())==423
    assert all(sum(1 for a,b in nodes if a==q)==117 for q in range(191))
    edges=[];adj={k:set() for k in nodes}
    for (q,r),a in nodes.items():
        candidates=[(q,r-1),(q,r+1)]+[(q+s,r+t) for s in (-1,1) for t in ((-1,0) if q%2==0 else (0,1))]
        for b in candidates:
            if b not in nodes:continue
            z=nodes[b]
            assert abs(math.hypot(a['x_px']-z['x_px'],a['y_px']-z['y_px'])-d)<.001
            adj[q,r].add(b)
            if a['id']<z['id']:edges.append((a['id'],z['id'],12,'GEOMETRIC_ONLY_UNVALIDATED'))
    assert all(len(v)<=6 and all(k in adj[b] for b in v) for k,v in adj.items())
    assert len(edges)==sum(map(len,adj.values()))//2
    seen=set();todo=[next(iter(nodes))]
    while todo:
        k=todo.pop()
        if k not in seen:seen.add(k);todo.extend(adj[k]-seen)
    assert len(seen)==len(nodes)
    out.mkdir(parents=True,exist_ok=True)
    with (out/'idraluna_grid_index.csv').open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(next(iter(nodes.values()))));writer.writeheader();writer.writerows(nodes.values())
    with (out/'idraluna_geometric_contacts.csv').open('w',newline='') as f:
        writer=csv.writer(f);writer.writerow(['a','b','nominal_center_miles','status']);writer.writerows(edges)
    summary={'source_sha256':m['source_sha256'],'nodes':len(nodes),'geometric_contacts':len(edges),'border_clipped':sum(n['border_clipped'] for n in nodes.values()),'overlay_review':sum(bool(n['overlay_review']) for n in nodes.values()),'id_identity':'NEW_UNCROSSWALKED','movement_routes':'NONE_ADOPTED','outputs':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(out.glob('*.csv'))}}
    (out/'grid_index_summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print('INDEX_SUMMARY',json.dumps(summary))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'generated/idraluna');generate(p.parse_args().out)
