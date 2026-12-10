"""Optional review image (Pillow); not required to run the game."""
from pathlib import Path
import json,math,colorsys,collections,sys
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parent
read=lambda n:json.loads((ROOT/n).read_text())
b=read('extended_board.json');g=read('extended_geometry.json');c=read('territorial_claims.json');s=read('geography_campaign_state.json');r=read('map_rivers.json')+read('v21_river_review.json');H={x['id']:x for x in b['hexes']};G={x['id']:x for x in g['hexes']};C=c['cells']; identity=c.get('geographic_identity',{}); scale=b['summary']['scale']; offset=b['summary']['display_offset']; pos={k:(v['x']*scale[0]+offset[0],v['y']*scale[1]+offset[1]) for k,v in G.items()}; W,Ht=b['summary']['image_size']; im=Image.new('RGB',(W,Ht),'#4c8ca3');d=ImageDraw.Draw(im)
population='--population' in sys.argv
terrain_only='--terrain' in sys.argv
colors={'open':'#d9e6a4','forest':'#638c55','wetland':'#7ea79b','mountain':'#8b7f72','water':'#4c8ca3','hills':'#b7b08b','tundra':'#d9e2d5','desolation':'#9b9078','desert':'#dcc18a'}
def rgb(x):return tuple(int(x[i:i+2],16) for i in (1,3,5))
sides={**{f['faction']:f['side'] for f in read('evs_catalog_runtime.json')['wars'][0]['factions']},**s['faction_sides']}
def faction_color(f):
 explicit={"Longbeard Dwarves":"#b4a36d","Northern Orcs":"#8b6276","Northmen":"#6f9cbb","Men of the White Mountains":"#b78f68","Men of Enedwaith and Dunland":"#af8860","Men of Calenardhon":"#b5b36e"}
 if f in explicit:return rgb(explicit[f])
 h=2166136261
 for v in f:h=((h^ord(v))*16777619)&0xffffffff
 side=sides.get(f); local={'Independent Rhovanion Men':95,'Independent Calenardhon communities':52,'Northern Waste communities':165,'Northern mountain communities':285,'Iron Hills communities':265,'White Mountains local communities':35,'Independent mountain communities':310}; hue=(local[f] if f in local else 190+h%45 if side=='Good' else 8+h%24 if side=='Evil' else 38+h%22)/360
 return tuple(round(x*255) for x in colorsys.hls_to_rgb(hue,.54 if side=='Good' else .58 if side=='Evil' else .64,.6))
for k,h in H.items():
 x,y=pos[k];t=c['terrain_overrides'].get(k,h.get('terrain_candidate'));status=h['status']
 if status=='excluded' and k not in C:continue
 if status=='review' and (h.get('reason')=='border_clipped' or (min(h.get('rgb') or [0])>=245 and not h.get('gis_cell'))):continue
 if t not in colors:continue
 base=rgb(colors[t]);r0=C.get(k,{});f=(r0.get('population') if population and r0.get('status')!='disputed' else r0.get('faction'));f=(r0.get("geographic_identity") or identity.get(f,f)) if not population else f;alpha=.34 if r0.get('status') in ('local_authority','population_associated') else .39;fill=tuple(round((1-alpha)*a+alpha*b) for a,b in zip(base,faction_color(f))) if f and not terrain_only else base
 d.polygon([(x+5.48*math.cos(i*math.pi/3),y+5.48*math.sin(i*math.pi/3)) for i in range(6)],fill=fill)
 if not terrain_only and not population and r0.get('range_uncertainty'):d.line((x-2,y+2,x+2,y-2),fill='#a39785',width=1)
 if not terrain_only and C.get(k,{}).get('status')=='disputed':d.line((x-2,y+2,x+2,y-2),fill='#8d6942',width=1)
for a,b in ([] if terrain_only else g['geometric_contacts']):
 fa=C.get(a,{}).get('population' if population else 'faction');fb=C.get(b,{}).get('population' if population else 'faction')
 if not population:fa,fb=C.get(a,{}).get("geographic_identity") or identity.get(fa,fa),C.get(b,{}).get("geographic_identity") or identity.get(fb,fb)
 if fa==fb or not a in C or not b in C:continue
 x,y=pos[a];u,v=pos[b];dx=u-x;dy=v-y;l=math.hypot(dx,dy);mx=(x+u)/2;my=(y+v)/2;px=-dy/l*2.73;py=dx/l*2.73
 soft=any(C.get(k,{}).get('status') in ('local_authority','population_associated') for k in (a,b))
 if soft:d.line((mx-px*.4,my-py*.4,mx+px*.4,my+py*.4),fill='#8e8469',width=1)
 else:d.line((mx-px,my-py,mx+px,my+py),fill='#625a47',width=1)
for rr in r:
 if rr['kind']!='Stream' or rr.get('name') in ['Poros','Harnen','Anduin','Carnen','Celduin','Forest River','Enchanted River','Isen','Entwash','Lune','Baranduin','Gwathló','Lefnui','Limlight','Celebrant','Gladden River','Mitheithel','Bruinen','Glanduin','Sirannon','Langwell','Greylin','Nimrodel','Erui','Ringló','Morthond','Gilrain','Ciril','Serni','Morgulduin','Sirith','Adorn','Snowbourn']:
  if rr['kind']=='Review connection':
   for (x,y),(u,v) in zip(rr['points'],rr['points'][1:]):
    length=math.hypot(u-x,v-y);steps=max(1,math.ceil(length/7))
    for j in range(steps):
     a=j/steps;b=min(1,a+.5/steps);d.line((x+(u-x)*a,y+(v-y)*a,x+(u-x)*b,y+(v-y)*b),fill='#43809c',width=2)
  else:d.line([tuple(p) for p in rr['points']],fill='#43809c',width=1 if rr['kind']=='Stream' else 2)
short={'Forodwaith':'Forodwaith (local ranges)','Druedain':'Drúedain','Entwives of the gardens and Dagorlad':'Entwives’ gardens','Northern mountain peoples (Dwarves / Orcs)':'Northern mountain peoples','Iron Hills peoples (Dwarves / Orcs)':'Iron Hills peoples','Native coastal Men of future Umbar':'Umbar peoples','Native Eriador Men':'Eriador peoples','White Mountains and Calenardhon':'Mountain peoples (local kin)','Men of Anorien and Ithilien':'Anórien / Ithilien','Bruinen valley local inhabitants':'Bruinen locals','Central Anduin frontier Men':'Central Anduin peoples','Mainland Numenoreans':'Númenórean colony','Rhun':'Rhûn','Lorinand':'Lórinand','Khazad-dum':'Khazad-dûm'}
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; groups=collections.defaultdict(list)
for k,v in C.items():
 f=v.get('population' if population else 'faction');
 if f and v['status']!='disputed':groups[(v.get("geographic_identity") or identity.get(f,f)) if not population else f].append(k)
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
for f,ks,i in sorted([] if terrain_only else components,key=lambda p:(p[2]!=0,-len(p[1]),p[0],min(p[1]))):
 n=short.get(f,f);font=ImageFont.truetype(fontpath,16 if len(ks)>500 else 12 if i==0 else 10);mx=sum(pos[k][0] for k in ks)/len(ks);my=sum(pos[k][1] for k in ks)/len(ks); x,y=min((pos[k] for k in ks),key=lambda p:(p[0]-mx)**2+(p[1]-my)**2);w=d.textlength(n,font=font);h=15
 options=[(x,y)]+[(x+rad*math.cos(a*math.pi/4),y+rad*math.sin(a*math.pi/4)) for rad in (24,44,66,90,120,155,200) for a in range(8)]
 xx,yy=next((p for p in options if fit(*p,w,h)),(x,y));boxes.append((xx-w/2,yy-h/2,xx+w/2,yy+h/2))
 if math.hypot(xx-x,yy-y)>20:d.line((x,y,xx,yy),fill='#4b5144',width=1);d.ellipse((x-2,y-2,x+2,y+2),fill='#4b5144')
 d.text((xx,yy),n,font=font,anchor='mm',fill='#29342b',stroke_width=2,stroke_fill='#f8f3dc')
# The geographic anchor for Umbar is shown as a distinct point, not confused with realm label.
p=next(p for p in read('extended_board.json')['named_points'] if p['name']=='Umbar');x,y=pos[p['hex']];d.ellipse((x-3,y-3,x+3,y+3),fill='#fff2af',outline='#493d30');d.text((x+7,y+8),'Haven of Umbar (approx.)',font=ImageFont.truetype(fontpath,11),fill='#3a3428',stroke_width=2,stroke_fill='#f8f3dc')
# Delta is a reference point, not a surveyed set of distributaries.
if terrain_only:
 x,y=c['v21_revision']['river_mouth'];d.ellipse((x-2,y-2,x+2,y+2),fill='#43809c');d.text((x+5,y-14),'Harnen delta (approx.)',font=ImageFont.truetype(fontpath,11),fill='#26352d',stroke_width=2,stroke_fill='#fff4de')
# Add geographic reference labels in terrain mode. Locations are source anchors,
# not assertions that later settlements already existed in S.A.1693.
if terrain_only:
 labels={'Ered Luin':'Ered Luin','Misty Mountains':'Hithaeglir','Ered Mithrin':'Ered Mithrin','Iron Hills':'Iron Hills','Ered Nimrais':'Ered Nimrais','Ephel Duath':'Ephel Dúath','Ered Lithui':'Ered Lithui','Sea of Rhun':'Sea of Rhûn','Sea of Nurn':'Sea of Núrnen','Nenuial':'Nenuial','Long Lake':'Long Lake','Mt Doom':'Orodruin','Dagorlad':'Dagorlad','Emyn Muil':'Emyn Muil','Lond Daer':'Lond Daer','Mithlond':'Mithlond','Ost-in-Edhil':'Ost-in-Edhil','Gundabad':'Gundabad'}
 seen=set()
 for p in read('extended_board.json')['named_points']:
  n=p['name']
  if n not in labels or n in seen or p['hex'] not in pos:continue
  seen.add(n);x,y=pos[c.get('v20_place_overrides',{}).get(n,{}).get('hex',p['hex'])];d.text((x,y),labels[n],font=ImageFont.truetype(fontpath,12),anchor='mm',fill='#26352d',stroke_width=2,stroke_fill='#fff4de')
 for x,y,n in [(450,578,'Minhiriath'),(1100,1130,'Harnen'),(1430,1275,'Near Harad'),(1655,1010,'Unverified eastern lake'),(1020,120,'Northern Waste'),(1020,405,'Greenwood the Great'),(535,612,'Enedwaith'),(1000,625,'Entwives’ gardens'),(1325,865,'Mordor'),(1130,1210,'Harad')]:
  d.text((x,y),n,font=ImageFont.truetype(fontpath,15),anchor='mm',fill='#26352d',stroke_width=2,stroke_fill='#fff4de')
# review land is land-affiliated but deliberately not part of the legal route graph.
for k in c.get('v20_review_land',[]):
 x,y=pos[k];d.line((x-2,y+2,x+2,y-2),fill='#8a9d8b',width=1)
# Add a compact legend outside the map; no unclassified sea is asserted as tundra.
canvas=Image.new('RGB',(W,Ht+66),'#f8f5eb');canvas.paste(im,(0,0));dr=ImageDraw.Draw(canvas)
font=ImageFont.truetype(fontpath,14);small=ImageFont.truetype(fontpath,11)
dr.text((12,Ht+6),'S.A. 1693 • EVS v0.23 '+('physical geography' if terrain_only else 'faction affiliations'),font=font,fill='#29342b')
dr.text((12,Ht+28),'Broad geographic affiliations; Calenardhon political groups still separate · hatched mountain affiliations provisional · northern hatched land: no legal routes',font=small,fill='#29342b')
dr.text((12,Ht+45),'Blue = water or outside classified grid; dashed Harnen and Glanduin connections approximate; eastern/southern terrain and lakes outside published coverage provisional.',font=small,fill='#29342b')
canvas.save(ROOT/('terrain_preview_v23.png' if terrain_only else 'population_preview.png' if population else 'territory_preview.png'))
print('Rendered',len(groups),'realm labels')
