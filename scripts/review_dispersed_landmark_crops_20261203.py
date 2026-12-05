"""Review geographically dispersed landmark candidates on original Idraluna raster.
Predicted positions select search windows ONLY. No automatic marker matching.
"""
import base64,hashlib,io,json
from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1]
G=ROOT/'research/reference/idraluna/IDRALUNA_12MI_GRID_MANIFEST.json'
D=ROOT/'research/proposals/economic_grid_registration_diagnostic_20261202.json'
def main():
    g=json.loads(G.read_text());d=json.loads(D.read_text())
    p=ROOT/g['source_path'];assert hashlib.sha256(p.read_bytes()).hexdigest()==g['source_sha256']
    im=Image.open(p).convert('RGB')
    scale=g['center_pitch_px']/19.312128
    offset=next(x['model']['offset'] for x in d['fits'] if x['mode']=='fixed2')
    points=json.loads(Path('/tmp/economic-geometry/point_candidates.json').read_text())['point_candidates']
    targets=[('Mithlond','Cities'),('Hobbiton','Towns'),('Bree','Towns'),('Tharbad','Cities'),('Isengard','Citadels'),('Edoras','Cities'),('Dol Amroth','Cities'),('Erebor','Cities'),('Dale','Cities'),('Caras Galadhon','Cities')]
    crops=[]
    for name,layer in targets:
        q,=[q for q in points if q['layer']==layer and any(v==name for _,v in q['names'])]
        x=(2*q['x']/1000+offset[0])*scale;y=(-2*q['y']/1000+offset[1])*scale
        cx,cy=round(x),round(y);w,h=400,280
        b=(cx-w//2,cy-h//2,cx+w//2,cy+h//2)
        patch=im.crop(b);out=Image.new('RGB',(w,h+26),'white');out.paste(patch,(0,26))
        draw=ImageDraw.Draw(out);draw.text((4,5),f'{name}: crop origin {b[0]},{b[1]}',fill='black')
        # Crosshair marks prediction, not a measured landmark.
        draw.line((w//2-8,h//2+26,w//2+8,h//2+26),fill='magenta',width=2)
        draw.line((w//2,h//2+18,w//2,h//2+34),fill='magenta',width=2)
        crops.append(out)
        print('LANDMARK_CROP',json.dumps({'name':name,'source':[q['x'],q['y']],'predicted_pixel':[x,y],'crop_origin':b[:2]}))
    for i in range(0,len(crops),4):
        group=crops[i:i+4];sheet=Image.new('RGB',(800,612),'white')
        for j,patch in enumerate(group):sheet.paste(patch,((j%2)*400,(j//2)*306))
        buf=io.BytesIO();sheet.save(buf,format='JPEG',quality=90)
        enc=base64.b64encode(buf.getvalue()).decode()
        for j in range(0,len(enc),3000):print('LANDMARK_SHEET',i//4,j//3000,enc[j:j+3000])
if __name__=='__main__':main()
