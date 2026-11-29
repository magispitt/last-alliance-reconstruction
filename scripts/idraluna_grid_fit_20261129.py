"""Fit existing flat-top grid to original map, using source raster's repeating sea pattern.
Reconstructed IDs are NEW, not a claim of old Hccc-rrr identity.
"""
import json, math, hashlib, io, base64
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.optimize import minimize
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'12mi_middle_earth.png'
im=Image.open(p).convert('RGB')
a=np.asarray(im)
# Homogeneous ocean patches verified visually on source preview; avoid legend and land.
# Coordinates given relative to full raster, so independent of resampling.
rects=[(0.075,0.88,0.19,0.97),(0.075,0.76,0.16,0.86),(0.01,0.08,0.05,0.20)]
patches=[]
for l,t,r,b in rects:
    x0,y0,x1,y1=map(int,(l*im.width,t*im.height,r*im.width,b*im.height))
    arr=a[y0:y1,x0:x1].astype(float).mean(axis=2)
    # Faint hex outlines are brightness edges; remove terrain/background drift.
    hp=arr-gaussian_filter(arr,4)
    # Grid center pattern: compute Fourier amplitude near predicted frequency.
    patches.append((x0,y0,hp))
# For flat-top grid the vertical pitch D and column step sqrt(3)/2 D.
# reciprocal vectors: (1/C,0), (1/(2C),1/D), (-1/(2C),1/D).
def phase_power(d):
    c=d*math.sqrt(3)/2
    out=0
    for x0,y0,arr in patches:
        yy,xx=np.indices(arr.shape)
        for fx,fy in [(1/c,0),(1/(2*c),1/d),(-1/(2*c),1/d)]:
            out+=abs(np.mean(arr*np.exp(-2j*np.pi*(fx*(xx+x0)+fy*(yy+y0)))))**2
    return out
from scipy.optimize import minimize_scalar
guess=12.396*im.width/2048
scan=np.linspace(guess-1,guess+1,41)
best=max(scan,key=phase_power)
fit=minimize_scalar(lambda d:-phase_power(d),bounds=(best-.06,best+.06),method='bounded')
d=float(fit.x);c=d*math.sqrt(3)/2
# Fold sea pixels into a rectangular fundamental domain for even/odd columns.
# Use the mean outline contrast for phase fitting by sampling across the lattice.
# Edges sampled along six sides, corners excluded, on the original image.
samples=[]
for x0,y0,hp in patches:
    # Interior column/row ranges leave room for phase and vertices.
    for q in range(math.ceil((x0+2*d)/c),math.floor((x0+hp.shape[1]-2*d)/c)):
        for r in range(math.ceil((y0+2*d)/d),math.floor((y0+hp.shape[0]-2*d)/d)):
            samples.append((x0,y0,hp,q,r))
# use a finite selection of centers distributed across patches
def score(ox,oy,collect=False):
    total=[]
    rad=d/math.sqrt(3)
    for x0,y0,hp in patches:
        qr=[(q,r) for xx,yy,_,q,r in samples if xx==x0 and yy==y0]
        if not qr:continue
        q,r=np.asarray(qr).T
        cx=ox+q*c-x0;cy=oy+(r+(q%2)/2)*d-y0
        v=np.array([(rad*math.cos(k*math.pi/3),rad*math.sin(k*math.pi/3)) for k in range(6)])
        # score signed contrast between hex outline and parallel inward bands
        offsets=np.array([v[k]*(1-t)+v[(k+1)%6]*t for k in range(6) for t in (.2,.35,.5,.65,.8)])
        e=map_coordinates(hp,[cy[:,None]+offsets[:,1],cx[:,None]+offsets[:,0]],order=1,mode='nearest')
        near=map_coordinates(hp,[cy[:,None]+offsets[:,1]*.78,cx[:,None]+offsets[:,0]*.78],order=1,mode='nearest')
        total.append(float(np.mean(e-near)))
    return float(np.mean(total))
# Edge contrast can be light or dark; choose magnitude then inspect overlay.
pts=[(abs(score(x,y)),x,y) for x in np.linspace(0,c,25,endpoint=False) for y in np.linspace(0,d,29,endpoint=False)]
_,ox,oy=max(pts)
res=minimize(lambda p:-abs(score(*p)),[ox,oy],method='Nelder-Mead',options={'xatol':.005,'fatol':.0001})
ox,oy=map(float,res.x)
# Normalize origin to first column at x in [0,C), retaining parity shift.
shift=math.floor(ox/c);ox-=shift*c;oy=(oy+shift*d/2)%d
meta={'source_sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'source_size':list(im.size),'classification':'RECONSTRUCTED_GRID_REGISTRATION_NOT_HISTORICAL_GEOGRAPHY','orientation':'flat-top','center_pitch_px':d,'column_pitch_px':c,'origin_x_px':ox,'origin_y_px':oy,'edge_contrast':score(ox,oy),'prior_scaled_pitch_px':guess,'source_miles_per_center_step':12,'id_scheme':'I2026-C%03d-R%03d','id_warning':'new reconstructed IDs; prior Hccc-rrr crosswalk unverified'}
print('GRID_FIT',json.dumps(meta))
# Produce a crop with reconstructed outline overlay; visually verify native image registration.
crop=im.crop((500,4200,1350,4850));draw=ImageDraw.Draw(crop)
for q in range(math.floor((500-ox)/c)-1,math.ceil((1350-ox)/c)+1):
    for r in range(math.floor((4200-oy)/d)-1,math.ceil((4850-oy)/d)+1):
        x=ox+q*c-500;y=oy+(r+(q%2)/2)*d-4200
        v=[(x+d/math.sqrt(3)*math.cos(k*math.pi/3),y+d/math.sqrt(3)*math.sin(k*math.pi/3)) for k in range(6)]
        draw.line(v+[v[0]],fill=(240,35,35),width=1)
        draw.ellipse((x-1,y-1,x+1,y+1),fill=(240,35,35))
buf=io.BytesIO();crop.save(buf,format='JPEG',quality=80)
b64=base64.b64encode(buf.getvalue()).decode()
for i in range(0,len(b64),3000):print('GRID_PREVIEW_CHUNK',i//3000,b64[i:i+3000])
