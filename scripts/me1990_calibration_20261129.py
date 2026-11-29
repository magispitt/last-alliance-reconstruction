"""Draft map sensitivity and conservative fiscal token crosswalk, no historical adoption."""
import csv,io,json,math
from decimal import Decimal
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'archive/stages/step_10/outputs/SA3429_178_Region_First_Order_Integrated.csv'
MAP=ROOT/'deliverables/03_ME1990_3429_OPENING_HEX_GAMEPLAY.json'
CAL=ROOT/'research/proposals/LA-M3-opening-map-calibration-20261129.json'
OUT=ROOT/'deliverables/03_ME1990_OPENING_FISCAL_CROSSWALK_GAMEPLAY.csv'
FIELDS=["preset","sector","owner","fiscal_case","coverage_pct_GAMEPLAY","sector_budget_tGVE_CONDITIONAL","sector_tokens_floor_GAMEPLAY","on_map_tokens_GAMEPLAY","off_map_tokens_GAMEPLAY","tile_id","tile_tokens_GAMEPLAY"]
def build():
    with SRC.open(encoding='utf-8',newline='') as f: rows=list(csv.DictReader(f))
    source={(x['preset'],x['sector_id']):x for x in rows}
    assert len(source)==len(rows)==178
    tiles=json.loads(MAP.read_text())['tiles']
    sectors=sorted({t['sector'] for t in tiles})
    stream=io.StringIO(newline='');w=csv.writer(stream,lineterminator='\n');w.writerow(FIELDS)
    for preset in ('Minimal','Central','Maximal'):
        for fiscal,col in [('English','step3N_english_military_budget_tGVE_year'),('Roman','step3N_roman_military_budget_tGVE_year')]:
            for pct in (25,50,100):
                for sector in sectors:
                    x=source[preset,sector];v=Decimal(x[col])
                    assert v.is_finite() and v>=0
                    total=int(v//1000);on=total*pct//100;off=total-on
                    ids=sorted(t['id'] for t in tiles if t['sector']==sector)
                    assert all(t['owner']==x['owner'] for t in tiles if t['sector']==sector)
                    q,rem=divmod(on,len(ids))
                    for i,t in enumerate(ids):
                        w.writerow([preset,sector,x['owner'],fiscal,pct,x[col],total,on,off,t,q+int(i<rem)])
    return stream.getvalue()
def roundhex(q,r):
    x,z,y=round(q),round(r),round(-q-r)
    dx,dz,dy=abs(x-q),abs(z-r),abs(y+q+r)
    if dx>dy and dx>dz:x=-y-z
    elif dz>dy:z=-x-y
    return x,z
def map_sensitivity():
    m=json.loads(CAL.read_text());scale=m['scale_bar'];ratio=scale['miles']/(scale['right_x']-scale['left_x'])
    a=m['anchors'];ox,oy=a[m['origin']]
    for d in m['candidate_center_spacings_miles']:
        points={k:roundhex(((x-ox)-(y-oy)/math.sqrt(3))*ratio/d,2*(y-oy)*ratio/(math.sqrt(3)*d)) for k,(x,y) in a.items()}
        print('spacing',d,'miles, collisions',len(points)-len(set(points.values())),points)
    for x,y in m['links']:
        print(x,y,round(math.dist(a[x],a[y])*ratio,1),'conditional straight miles')
def test():
    generated=build();assert generated==OUT.read_text()
    rows=list(csv.DictReader(io.StringIO(generated)));assert len(rows)==234
    groups={}
    for x in rows:
        key=tuple(x[k] for k in ('preset','sector','fiscal_case','coverage_pct_GAMEPLAY'))
        groups.setdefault(key,[]).append(x)
    assert len(groups)==162
    for g in groups.values():
        a=g[0]
        assert sum(int(x['tile_tokens_GAMEPLAY']) for x in g)==int(a['on_map_tokens_GAMEPLAY'])
        assert int(a['on_map_tokens_GAMEPLAY'])+int(a['off_map_tokens_GAMEPLAY'])==int(a['sector_tokens_floor_GAMEPLAY'])
    map_sensitivity()
    print('PASS: 234 crosswalk rows, 162 sector budget cases; exact reproducibility and conservation')
if __name__=='__main__':test()
