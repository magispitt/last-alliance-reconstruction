"""Native registered crop for northern approach review; no route permissions."""
import json,io,base64,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1]
g=json.loads((ROOT/'research/reference/idraluna/IDRALUNA_12MI_GRID_MANIFEST.json').read_text())
p=ROOT/g['source_path']
assert hashlib.sha256(p.read_bytes()).hexdigest()==g['source_sha256']
im=Image.open(p).convert('RGB')
d,c,ox,oy=[g[k] for k in ('center_pitch_px','column_pitch_px','origin_x_px','origin_y_px')]
def emit(tag,crop):
    b=io.BytesIO();crop.save(b,format='JPEG',quality=82)
    s=base64.b64encode(b.getvalue()).decode()
    for i in range(0,len(s),3000):print(tag,i//3000,s[i:i+3000])
for tag,box in [('SOUTH',(2900,1700,4200,2630)),('REDHORN',(3000,2050,3960,2530))]:
    crop=im.crop(box);emit(tag,crop)
    draw=ImageDraw.Draw(crop)
    for q in range(191):
        for r in range(117):
            x=ox+q*c;y=oy+(r-q%2/2)*d
            if box[0]<x<box[2] and box[1]<y<box[3]:
                px,py=x-box[0],y-box[1]
                draw.ellipse((px-2,py-2,px+2,py+2),fill='red')
                draw.text((px-15,py+4),f'{q}/{r}',fill='white',stroke_width=1,stroke_fill='black')
    emit(tag+'GRID',crop)
