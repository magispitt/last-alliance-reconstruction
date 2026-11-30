import json,io,base64,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1]
m=json.loads((root/'research/reference/idraluna/IDRALUNA_12MI_GRID_MANIFEST.json').read_text())
im=Image.open(root/m['source_path']).convert('RGB')
# The prior native overview locates the three cities around x4400–4700, y3550–3650.
box=(3900,3500,4800,4380)
crop=im.crop(box)
b=io.BytesIO();crop.save(b,format='JPEG',quality=92)
def emit(tag,b):
    s=base64.b64encode(b.getvalue()).decode()
    for i in range(0,len(s),3000):print(tag,i//3000,s[i:i+3000])
emit('RAW',b)
d,c,ox,oy=[m[k] for k in ('center_pitch_px','column_pitch_px','origin_x_px','origin_y_px')]
draw=ImageDraw.Draw(crop)
for q in range(191):
    for r in range(117):
        x=ox+q*c;y=oy+(r-(q%2)/2)*d
        if box[0]<x<box[2] and box[1]<y<box[3]:
            px,py=x-box[0],y-box[1]
            draw.ellipse((px-2,py-2,px+2,py+2),fill='red')
            draw.text((px-16,py+4),f'{q}/{r}',fill='white',stroke_width=1,stroke_fill='black')
b=io.BytesIO();crop.save(b,format='JPEG',quality=90);emit('GRID',b)
