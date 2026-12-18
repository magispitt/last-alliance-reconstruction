"""Extract playable map data from the owner's v42 archive, not the source artwork.
Run: python evs/scripts/import_v42_map.py EVS_full_campaign_v42.zip
"""
import csv, hashlib, json, sys, zipfile, math
from collections import Counter, defaultdict
from pathlib import Path
ARCHIVE_SHA = 'b9cea0191c83242307b15fefe2c4afa4161ae405a784c1298ef794e42a2cecc4'
target=Path(__file__).resolve().parents[1]/'reference'/'v63a_recovered_map.json'
with open(sys.argv[1],'rb') as f: assert hashlib.file_digest(f,'sha256').hexdigest()==ARCHIVE_SHA
with zipfile.ZipFile(sys.argv[1]) as z:
 def read(n): return json.loads(z.read(n))
 g=read('extended_geometry.json'); board=read('extended_board.json'); s=read('geography_campaign_state.json'); claims=read('territorial_claims.json'); rivers=read('map_rivers.json')+read('v21_river_review.json'); palette=read('political_palette_v25.json')
 G={x['id']:x for x in g['hexes']}; H={x['id']:x for x in board['hexes']}; L=s['hexes']; C=claims['cells']
 def qr(x): return round((x['x']-11.4439)/36.78018),round((x['y']-27.3272)/42.4701-(x['x']-11.4439)/36.78018/2)
 coords={k:qr(v) for k,v in G.items()}; assert len(set(coords.values()))==len(G)==31128
 def dist(a,b):
  q,r=coords[a];u,v=coords[b];return max(abs(q-u),abs(r-v),abs(q+r-u-v))
 assert all(dist(a,b)==1 for a,b in g['geometric_contacts'])
 assert all(dist(*k.split('|'))==1 for k in s['edges'])
 # Terrain in authoritative land state takes precedence. Non-playable visual
 # candidates are never promoted into playable land; keep review and outside separate.
 names=[None]; ts=['outside','water','review','open','forest','hills','mountain','wetland','tundra','desolation','desert']; statuses=[None,'claim','local_authority','disputed','anchored']; grades=[None]
 def idx(v,a):
  if v not in a:a.append(v)
  return a.index(v)
 cells=[]
 for k,(q,r) in sorted(coords.items(),key=lambda x:x[1]):
  l=L.get(k); h=H[k]; c=C.get(k,{}); candidate=claims['terrain_overrides'].get(k,h.get('terrain_candidate'))
  if l: terrain=display=l['terrain']
  elif k in C: terrain='review';display=candidate if candidate in ts[3:] else 'review'
  elif candidate=='water':terrain=display='water'
  elif h['status']=='review' and h.get('reason')!='border_clipped':terrain=display='review'
  else:terrain=display='outside'
  # Source ID is reproducible from exact lattice coordinates; EXT row convention
  # differs for odd columns and is NOT the I2026 visible row.
  row=r+q//2+(q%2 if k.startswith('I2026') else 0)
  reconstructed=f'I2026-C{q:03}-R{row:03}' if k.startswith('I2026') else f'EXT-Q{q:+04}-R{row:+04}'
  assert reconstructed==k,(k,reconstructed)
  # Handle actual accepted boundary by original visible-row convention (R130).
  cells.append([q,r,int(k.startswith('EXT')),ts.index(terrain),ts.index(display),idx(c.get('faction'),names),idx(l.get('owner') if l else None,names),idx(l.get('controller') if l else None,names),idx(c.get('alternate'),names),idx(c.get('status'),statuses),idx(l.get('mountain_grade') if l else None,grades)])
 # Encode archived absent legal edges, not geometry-only contacts; both land endpoints.
 legal=set(s['edges']);blocked=[]
 for a,b in g['geometric_contacts']:
  if a in L and b in L and '|'.join(sorted([a,b])) not in legal:
   blocked.append([*coords[a],*coords[b]])
 assert len(legal)+len(blocked)==sum(a in L and b in L for a,b in g['geometric_contacts'])
 # The archived display river vectors are in extended-map display pixels.
 # Convert into the canonical flat-top world coordinate system; retain named
 # and review line metadata; no raster or third-party artwork is distributed.
 sx,sy=board['summary']['scale']; ox,oy=board['summary']['display_offset']
 def point(p):return [round((p[0]-ox-11.4439*sx)/(36.78018*sx)*1.5,3),round((p[1]-oy-27.3272*sy)/(42.4701*sy)*math.sqrt(3),3)]
 rvs=[[rr.get('name'),rr['kind'],[point(p) for p in rr['points']]] for rr in rivers if len(rr.get('points',[]))>=2]
 points=[[p['name'],*coords[p['hex']],p['status']] for p in board['named_points'] if p['hex'] in G and p['status']!='outside_raster']
 objectives=[[n,*coords[k],'campaign_objective'] for n,k in s['campaign_objectives'].items()]
 # Derive broad political label anchors from contiguous claim components, like the original renderer.
 adj=defaultdict(list)
 for a,b in g['geometric_contacts']:adj[a].append(b);adj[b].append(a)
 labels=[]; by=defaultdict(set)
 for k,c in C.items():
  if k not in G or c.get('status')=='disputed':continue
  f=c.get('faction')
  if f=='Harad':
   q,r=coords[k];f='Far Harad' if r+q//2+q%2>=130 else 'Near Harad'
  if f:by[f].add(k)
 for f,remaining in by.items():
  # repeated components are visually meaningful only if fairly large.
  parts=[]
  while remaining:
   a=min(remaining);remaining.remove(a);part=[a]
   for k in part:
    for u in adj[k]:
     if u in remaining:remaining.remove(u);part.append(u)
   parts.append(part)
  for i,part in enumerate(sorted(parts,key=lambda p:(-len(p),min(p)))):
   if i and len(part)<35:continue
   q=sum(coords[k][0] for k in part)/len(part);r=sum(coords[k][1] for k in part)/len(part)
   p=min(part,key=lambda k:((coords[k][0]-q)**2+(coords[k][1]-r)**2+(sum(coords[k])-q-r)**2,k))
   labels.append([f,*coords[p],len(part)])
 labels.sort(key=lambda x:-x[3])
 out={'archiveSHA':ARCHIVE_SHA,'geographyRevision':s['geography_revision'],'names':names,'terrains':ts,'statuses':statuses,'mountainGrades':grades,'cells':cells,'blocked':blocked,'rivers':rvs,'points':points+objectives,'labels':labels,'palette':palette,'counts':{'geometry':len(G),'archivedLand':len(L),'archivedAssigned':sum(h['owner'] is not None for h in L.values()),'archivedEdges':len(legal),'blocked':len(blocked),'archivedDisputed':sum(c.get('status')=='disputed' for c in C.values())}}
 hydro={'archiveSHA':ARCHIVE_SHA,'rivers':out.pop('rivers'),'points':out.pop('points')}
 target.with_name('v63a_recovered_hydrography.json').write_text(json.dumps(hydro,separators=(',',':'),ensure_ascii=False)+'\n')
 target.write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False)+'\n')
 print(target, target.stat().st_size,out['counts'],Counter(ts[x[3]] for x in cells), 'rivers',len(rvs),'points',len(points+objectives))
