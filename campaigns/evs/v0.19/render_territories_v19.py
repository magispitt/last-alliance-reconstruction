"""Optional review image (Pillow); not required to run the game."""
from pathlib import Path
import json,math,colorsys,collections,sys
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parent
read=lambda n:json.loads((ROOT/n).read_text())
b=read('extended_board.json');g=read('extended_geometry.json');c=read('territorial_claims.json');s=read('geography_campaign_state.json');r=read('map_rivers.json');H={x['id']:x for x in b['hexes']};G={x['id']:x for x in g['hexes']};C=c['cells']; scale=b['summary']['scale']; offset=b['summary']['display_offset']; pos={k:(v['x']*scale[0]+offset[0],v['y']*scale[1]+offset[1]) for k,v in G.items()}; W,Ht=b['summary']['image_size']; im=Image.new('RGB',(W,Ht),'#4c8ca3');d=ImageDraw.Draw(im)
population='--population' in sys.argv
colors={'open':'#d9e6a4','forest':'#638c55','wetland':'#7ea79b','mountain':'#8b7f72','water':'#4c8ca3','hills':'#b7b08b','tundra':'#d9e2d5','desolation':'#9b9078','desert':'#dcc18a'}
def rgb(x):return tuple(int(x[i:i+2],16) for i in (1,3,5))
sides={f['faction']:f['side'] for f in read('evs_catalog_runtime.json')['wars'][0]['factions']}
def faction_color(f):
 h=2166136261
 for v in f:h=((h^ord(v))*16777619)&0xffffffff
 side=sides.get(f); local={'Independent Rhovanion Men':95,'Independent Calenardhon communities':52,'Northern Waste communities':165,'Northern mountain communities':285,'Iron Hills communities':265,'White Mountains local communities':35,'Independent mountain communities':310}; hue=(local[f] if f in local else 190+h%45 if side=='Good' else 8+h%24 if side=='Evil' else 38+h%22)/360
 return tuple(round(x*255) for x in colorsys.hls_to_rgb(hue,.54 if side=='Good' else .58 if side=='Evil' else .64,.6))
for k,h in H.items():
 x,y=pos[k];t=c['terrain_overrides'].get(k,h.get('terrain_candidate'));status=h['status']
 if status=='excluded':t='water' if x<180 else 'tundra'
 if status=='review' and (h.get('reason')=='border_clipped' or (min(h.get('rgb') or [0])>=245 and not h.get('gis_cell'))):continue
 if t not in colors:continue
 base=rgb(colors[t]);r0=C.get(k,{});f=(r0.get('population') if population and r0.get('status')!='disputed' else r0.get('faction'));alpha=.34 if r0.get('status') in ('local_authority','population_associated') else .39;fill=tuple(round((1-alpha)*a+alpha*b) for a,b in zip(base,faction_color(f))) if f else base
 d.polygon([(x+5.48*math.cos(i*math.pi/3),y+5.48*math.sin(i*math.pi/3)) for i in range(6)],fill=fill)
 if C.get(k,{}).get('status')=='disputed':d.line((x-2,y+2,x+2,y-2),fill='#8d6942',width=1)
for a,b in g['geometric_contacts']:
 fa=C.get(a,{}).get('population' if population else 'faction');fb=C.get(b,{}).get('population' if population else 'faction')
 if fa==fb or not a in C or not b in C:continue
 x,y=pos[a];u,v=pos[b];dx=u-x;dy=v-y;l=math.hypot(dx,dy);mx=(x+u)/2;my=(y+v)/2;px=-dy/l*2.73;py=dx/l*2.73
 soft=any(C.get(k,{}).get('status') in ('local_authority','population_associated') for k in (a,b))
 if soft:d.line((mx-px*.4,my-py*.4,mx+px*.4,my+py*.4),fill='#8e8469',width=1)
 else:d.line((mx-px,my-py,mx+px,my+py),fill='#625a47',width=1)
for rr in r:
 if rr['kind']!='Stream' or rr.get('name') in ('Harnen','Poros'):
  d.line([tuple(p) for p in rr['points']],fill='#43809c',width=1)
short={'Forodwaith':'Forodwaith (local ranges)','Druedain':'Drúedain','Entwives of the gardens and Dagorlad':'Entwives’ gardens','Northern mountain peoples (Dwarves / Orcs)':'Northern mountain peoples','Iron Hills peoples (Dwarves / Orcs)':'Iron Hills peoples','Native coastal Men of future Umbar':'Umbar peoples','Native Eriador Men':'Eriador peoples','White Mountains and Calenardhon':'White Mountains peoples','Men of Anorien and Ithilien':'Anórien / Ithilien','Bruinen valley local inhabitants':'Bruinen locals','Central Anduin frontier Men':'Central Anduin peoples','Mainland Numenoreans':'Númenórean colony','Rhun':'Rhûn','Lorinand':'Lórinand','Khazad-dum':'Khazad-dûm'}
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; groups=collections.defaultdict(list)
for k,v in C.items():
 f=v.get('population' if population else 'faction');
 if f and v['status']!='disputed':groups[f].append(k)
adj=collections.defaultdict(list)
for a,b in g['geometric_contacts']:
 adj[a].append(b);adj[b].append(a)
components=[]
for f,ks in groups.items():
 rem=set(ks); parts=[]
 while rem:
  h=min(rem);rem.remove(h);q=[h]
  for u in q:
   for v in adj[u]:
    if v in rem:rem.remove(v);q.append(v)
  parts.append(q)
 parts.sort(key=lambda q:(-len(q),min(q)))
 for i,q in enumerate(parts):
  if i==0 or len(q)>=18 or any(C[h]['status']=='anchored' for h in q):components.append((f,q,i))
boxes=[]
def fit(x,y,w,h):return x-w/2>=3 and x+w/2<=W-3 and y-h/2>=3 and y+h/2<=Ht-3 and not any(not(x+w/2+3<a or x-w/2-3>c or y+h/2+3<b or y-h/2-3>e) for a,b,c,e in boxes)
for f,ks,i in sorted(components,key=lambda p:(p[2]!=0,-len(p[1]),p[0],min(p[1]))):
 n=short.get(f,f);font=ImageFont.truetype(fontpath,16 if len(ks)>500 else 12 if i==0 else 10);mx=sum(pos[k][0] for k in ks)/len(ks);my=sum(pos[k][1] for k in ks)/len(ks); x,y=min((pos[k] for k in ks),key=lambda p:(p[0]-mx)**2+(p[1]-my)**2);w=d.textlength(n,font=font);h=15
 options=[(x,y)]+[(x+rad*math.cos(a*math.pi/4),y+rad*math.sin(a*math.pi/4)) for rad in (24,44,66,90,120,155,200) for a in range(8)]
 xx,yy=next((p for p in options if fit(*p,w,h)),(x,y));boxes.append((xx-w/2,yy-h/2,xx+w/2,yy+h/2))
 if math.hypot(xx-x,yy-y)>20:d.line((x,y,xx,yy),fill='#4b5144',width=1);d.ellipse((x-2,y-2,x+2,y+2),fill='#4b5144')
 d.text((xx,yy),n,font=font,anchor='mm',fill='#29342b',stroke_width=2,stroke_fill='#f8f3dc')
# The geographic anchor for Umbar is shown as a distinct point, not confused with realm label.
p=next(p for p in read('extended_board.json')['named_points'] if p['name']=='Umbar');x,y=pos[p['hex']];d.ellipse((x-3,y-3,x+3,y+3),fill='#fff2af',outline='#493d30');d.text((x+7,y+8),'Umbar (approx. source point)',font=ImageFont.truetype(fontpath,11),fill='#3a3428',stroke_width=2,stroke_fill='#f8f3dc')
im.save(ROOT/('population_preview.png' if population else 'territory_preview.png'))
print('Rendered',len(groups),'realm labels')
