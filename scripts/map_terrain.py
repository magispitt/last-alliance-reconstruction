"""Review-only raster terrain extraction for the registered 12-mile board.
Requires Pillow. No historical ownership, crossings or legal routes inferred.
"""
import argparse
import csv
import hashlib
import json
import math
import statistics
from collections import Counter
from pathlib import Path
from PIL import Image, ImageDraw

# RGB medians calibrated to the submitted compressed map and its legend.
PALETTE = {
    'open': [(210,228,139)], 'forest': [(74,155,49)],
    'wetland': [(120,183,154),(133,192,165)],
    'mountain': [(121,110,97),(132,119,101)],
    'water': [(25,128,137)], 'hills': [(180,184,136),(172,174,127)],
    'tundra': [(221,250,237)], 'desolation': [(134,131,120)],
    'unlabelled_sand': [(228,211,145)],
}
SOURCE_SIZE = (7015,4960)
MASKS = [(4490,0,7015,310),(0,2550,510,4960)]
PITCH = 42.47009278340972
COLORS = {k:v[0] for k,v in PALETTE.items()}
COST = {'open':2,'forest':3,'wetland':4,'hills':3,'tundra':3}


def classify(rgb):
    scores=sorted((min(math.dist(rgb,p) for p in colors),k) for k,colors in PALETTE.items())
    dist,kind=scores[0]; margin=scores[1][0]-dist
    return kind,dist,margin


def extract(image, geometry, out):
    g=json.loads(geometry.read_text()); im=Image.open(image).convert('RGB')
    w,h=im.size; sx=w/SOURCE_SIZE[0]; sy=h/SOURCE_SIZE[1]
    if abs(sx/sy-1)>.005: raise ValueError('Aspect ratio differs; register raster first')
    if len(g['hexes'])!=22347 or len(g['geometric_contacts'])!=66426:
        raise ValueError('Unexpected registered grid')
    out.mkdir(parents=True,exist_ok=True)
    rx=PITCH/math.sqrt(3); ry=PITCH/2
    rows=[]; lookup={}; preview=im.copy(); draw=ImageDraw.Draw(preview)
    for cell in g['hexes']:
        x,y=cell['x'],cell['y']; px,py=round(x*sx),round(y*sy)
        masked=any(x+rx>=a and x-rx<=c and y+ry>=b and y-ry<=d for a,b,c,d in MASKS)
        clipped=x-rx<0 or x+rx>=SOURCE_SIZE[0] or y-ry<0 or y+ry>=SOURCE_SIZE[1]
        # sample around center, excluding outer boundary of the hex
        radius=max(1,round(PITCH*min(sx,sy)*.23))
        pixels=[im.getpixel((i,j)) for i in range(max(0,px-radius),min(w,px+radius+1)) for j in range(max(0,py-radius),min(h,py+radius+1))]
        rgb=tuple(round(statistics.median(ch)) for ch in zip(*pixels)); kind,dist,margin=classify(rgb)
        agreement=sum(classify(p)[0]==kind for p in pixels)/len(pixels)
        reason=''
        if masked: reason='legend_or_title'
        elif clipped: reason='border_clipped'
        elif dist>28: reason='palette_distance'
        elif margin<9: reason='ambiguous_palette'
        elif agreement<.55: reason='mixed_pixels'
        elif kind=='unlabelled_sand': reason='not_in_legend'
        status='review' if reason else 'candidate'
        row={'id':cell['id'],'x_px':px,'y_px':py,'terrain_candidate':None if masked else kind,'status':status,'reason':reason,'distance':round(dist,2),'margin':round(margin,2),'pixel_agreement':round(agreement,3),'rgb':list(rgb)}
        rows.append(row); lookup[cell['id']]=row
        if not masked:
            col=(237,40,140) if status=='review' else COLORS[kind]
            draw.ellipse((px-1,py-1,px+1,py+1),fill=col)
    # These are review candidates only: not legal roads, bridges or borders.
    contacts=[]
    for a,b in g['geometric_contacts']:
        ra,rb=lookup[a],lookup[b]
        if all(r['status']=='candidate' and r['terrain_candidate'] in COST for r in (ra,rb)):
            contacts.append({'a':a,'b':b,'terrain_mp_candidate':max(COST[ra['terrain_candidate']],COST[rb['terrain_candidate']])})
    summary={'classification':'PROVISIONAL THIRD AGE RASTER TERRAIN; NOT AN ADOPTED SECOND AGE BOARD','image_sha256':hashlib.sha256(image.read_bytes()).hexdigest(),'image_size':[w,h],'scale':[sx,sy],'hexes':len(rows),'candidate_terrain':dict(Counter(r['terrain_candidate'] for r in rows if r['status']=='candidate')),'review_reasons':dict(Counter(r['reason'] for r in rows if r['status']=='review')),'review_cells':sum(r['status']=='review' for r in rows),'land_contact_candidates':len(contacts),'legal_edges':0,'warning':'Palette confidence is a heuristic, not verified accuracy. No roads, rivers, mountain passes, settlements, winter assignments, ownership or supply access inferred.'}
    (out/'terrain_layer.json').write_text(json.dumps({'summary':summary,'hexes':rows,'candidate_contacts':contacts,'edges':{}},separators=(',',':'))+'\n')
    with (out/'terrain_review.csv').open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0])); writer.writeheader();writer.writerows(rows)
    preview.save(out/'terrain_review.png')
    (out/'terrain_summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    return summary


if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('image',type=Path);p.add_argument('geometry',type=Path);p.add_argument('--out',type=Path,default=Path('terrain_review'));a=p.parse_args();print(json.dumps(extract(a.image,a.geometry,a.out),indent=2))
