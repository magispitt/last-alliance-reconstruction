"""Source-artwork diagnostic: inspect legend and Gondor/Mordor crop, no historical assignments."""
from PIL import Image,ImageDraw
from pathlib import Path
import json,io,base64,collections
ROOT=Path(__file__).resolve().parents[1]
m=json.loads((ROOT/'research/reference/idraluna/IDRALUNA_12MI_GRID_MANIFEST.json').read_text())
im=Image.open(ROOT/m['source_path']).convert('RGB')
def show(tag,img,maxdim=1300):
    img.thumbnail((maxdim,maxdim))
    b=io.BytesIO();img.save(b,format='PNG')
    s=base64.b64encode(b.getvalue()).decode()
    for i in range(0,len(s),3000): print(tag,i//3000,s[i:i+3000])
# crop from visual map overview (x=0.42..0.92,y=0.59..0.95)
box=(2940,2920,6450,4720)
crop=im.crop(box)
# downsample for geographic inspection; grid labels every 5 columns/rows
crop.thumbnail((1250,1250));scale=crop.width/(box[2]-box[0]);draw=ImageDraw.Draw(crop)
d,c,ox,oy=[m[k] for k in ('center_pitch_px','column_pitch_px','origin_x_px','origin_y_px')]
for q in range(191):
    for row in range(117):
        x=ox+q*c;y=oy+(row-(q%2)/2)*d
        if box[0]<x<box[2] and box[1]<y<box[3] and q%5==0 and row%5==0:
            px,py=(x-box[0])*scale,(y-box[1])*scale
            draw.ellipse((px-2,py-2,px+2,py+2),fill='red')
            draw.text((px+2,py),f'{q}/{row}',fill='black',stroke_width=1,stroke_fill='white')
show('THEATRE',crop)
show('LEGEND',im.crop((0,2550,510,4960)),1600)
# quantized colors from interior of hexes, excluding center symbol
counts=collections.Counter()
for q in range(80,177):
    for row in range(69,111):
        x=ox+q*c;y=oy+(row-(q%2)/2)*d
        for dx,dy in [(-10,-10),(10,-10),(-10,10),(10,10),(0,-13),(0,13)]:
            rgb=im.getpixel((round(x+dx),round(y+dy)))
            counts[tuple(round(v/8)*8 for v in rgb)]+=1
print('COLORS',json.dumps(counts.most_common(40)))
