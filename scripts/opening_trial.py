"""Build a clearly labelled provisional EVS scenario from the expanded review board.
No historical claims or unverified mountain crossings are silently authorised.
Run against the exact EVS catalogue; defaults inactive, optional known-rate activation.
"""
import argparse, collections, json, math
from pathlib import Path
import scenario_loader as loader
import campaign_session as session
core=session.core

LAND={'open','forest','hills','wetland','tundra','desert','desolation'}
FORTS={'Gundabad':('Northern Longbeards',10000), 'Ost-in-Edhil':('Eregion',10000), 'Khazad':('Khazad-dum',20000), 'Barad':('Mordor',30000)}
SHARED={'NE09':('Iron Hills','Iron Hills Orcs'), 'NE12':('Northern Longbeards','Northern mountain Orcs'), 'KD04':('Iron Hills Orcs',), 'GO06':('Calenardhon allies','White Mountains and Calenardhon'), 'GO07':('Calenardhon allies','White Mountains and Calenardhon')}

def build(board,geometry,catalog,active=False):
    w=next(x for x in catalog['wars'] if x['id']=='EVS_expanded_playable')
    rows={x['id']:x for x in w['columns']}; cross={x['id']:x for x in board['army_crosswalk']}
    fs={x['faction']:x for x in w['factions'] if core.integer(x['annual_income'])}
    sides={f: next(c['side'] for c in cross.values() if c['faction']==f) for f in fs}
    cells={c['id']:c for c in board['hexes']}; coords={h:c['native_xy'] for h,c in cells.items() if c.get('native_xy')}
    candidates={h:c for h,c in cells.items() if c.get('terrain_candidate') in LAND and c.get('status') in ('candidate','provisional') and h in coords}
    def dist(a,b): return math.dist(coords[a],coords[b])/9656.064 # native hex spacing
    def nearest(h,choices): return min(choices,key=lambda k:(dist(h,k),k)) if choices else None
    def point(name): return next((p['hex'] for p in board['named_points'] if name.lower() in p['name'].lower()),None)
    # Broad single-claim proxies remain provisional; ambiguous multi-claim cells stay unassigned.
    hs={h:dict(controller=c['owner_candidate'],owner=c['owner_candidate'],terrain=c['terrain_candidate'],sector=c.get('sector_candidate'),basis=c['politics_status']) for h,c in candidates.items() if c.get('owner_candidate') in fs and c['politics_status'] in ('sector_proxy','boundary_review')}
    notes=[]; homes={}; used=set(); fortsites={}; special_home={}
    # Two source-specific settlement corrections. Do not treat fiscal gap allocation as military ownership.
    for f,anchor,choices in [
        ('Mainland Numenoreans',point('Lond Daer'),[h for h,c in candidates.items() if h not in hs and c.get('politics_status')=='unassigned_sector']),
        ('Central Anduin frontier Men',None,[h for h,c in candidates.items() if h not in hs and c.get('gis_cell')=='CELL-0367'])]:
        if f not in fs: continue
        if anchor in coords: site=nearest(anchor,[h for h in choices if dist(anchor,h)<=3])
        else: site=min(choices,key=lambda h:(sum(dist(h,k) for k in choices),h)) if choices else None
        if site:
            hs[site]=dict(controller=f,owner=f,terrain=candidates[site]['terrain_candidate'],sector=candidates[site].get('sector_candidate'),basis='trial local settlement in source geographic area')
            special_home[f]=site;used.add(site);notes.append(dict(kind='settlement',faction=f,anchor=anchor,hex=site,basis='Lond Daer coastal land snap or CELL-0367 fiscal source; provisional local holding'))
    # Assign local trial holdings, not a fiscal-share partition. All other shared hexes remain disputed.
    for name,(f,cap) in FORTS.items():
        if f not in fs: continue
        anchor=point(name)
        if anchor not in coords: continue
        choices=[h for h,c in hs.items() if c['controller']==f and dist(anchor,h)<=5]
        # Gundabad's geographic site is an explicit local holding in the trial.
        if name=='Gundabad' and anchor in candidates and anchor not in hs:
            hs[anchor]=dict(controller=f,owner=f,terrain=candidates[anchor]['terrain_candidate'],sector=candidates[anchor].get('sector_candidate'),basis='trial named fortress holding');site=anchor
        else: site=nearest(anchor,choices)
        if site is None:
            choices=[h for h,c in candidates.items() if h not in hs and c.get('sector_candidate') in ('NE12','KD01','KD02','KD03','MO01','NE06') and dist(anchor,h)<=4]
            site=nearest(anchor,choices)
            if site: hs[site]=dict(controller=f,owner=f,terrain=candidates[site]['terrain_candidate'],sector=candidates[site].get('sector_candidate'),basis='trial fortress entrance holding')
        if site:
            fortsites[f]=(name,site,cap); used.add(site); notes.append(dict(kind='fortress',name=name,faction=f,anchor=anchor,hex=site,snap_hexes=round(dist(anchor,site),2),basis='known fortress, provisional accessible supply site'))
        else: notes.append(dict(kind='fortress',name=name,faction=f,warning='No suitable local owned land; withheld'))
    # Each rival faction in a shared sector receives a distinct trial muster site.
    for f in fs:
        relevant=[c for c in cross.values() if c['faction']==f and c.get('registered_hex') in coords]
        for c in relevant:
            h=c['registered_hex']; sec=cells[h].get('sector_candidate')
            if c['id'] not in rows or f not in SHARED.get(sec,()): continue
            key=(f,h)
            if key in homes: continue
            if f in fortsites and f=='Northern Longbeards': site=fortsites[f][1]
            else:
                anchor=point('Iron Hills') if f=='Iron Hills' else h
                if anchor not in coords: anchor=h
                options=[k for k,v in candidates.items() if v.get('sector_candidate')==sec and k not in hs and k not in used]
                site=nearest(anchor,options)
            if site:
                # Radius two gives a small local holding; never overwrite other claims.
                for k,v in candidates.items():
                    if k not in hs and v.get('sector_candidate')==sec and dist(site,k)<=2.05:
                        hs[k]=dict(controller=f,owner=f,terrain=v['terrain_candidate'],sector=sec,basis='trial local disputed-sector holding')
                if site not in hs: hs[site]=dict(controller=f,owner=f,terrain=candidates[site]['terrain_candidate'],sector=sec,basis='trial local holding')
                homes[key]=site;used.add(site); notes.append(dict(kind='shared_sector',faction=f,sector=sec,origin=h,hex=site,snap_hexes=round(dist(h,site),2)))
    # Contiguous unassigned local hinterland for isolated trial holdings. These are NOT fiscal transfers.
    local_holdings={**special_home,**{f:v[1] for f,v in fortsites.items() if f=='Northern Longbeards'}}
    for f,site in local_holdings.items():
        for h,c in candidates.items():
            if h in hs or dist(site,h)>2.05 or c.get('politics_status')!='unassigned_sector': continue
            if f=='Central Anduin frontier Men' and c.get('gis_cell')!='CELL-0367': continue
            hs[h]=dict(controller=f,owner=f,terrain=c['terrain_candidate'],sector=c.get('sector_candidate'),basis='trial local unassigned hinterland; no historic claim')
    # Add ordinary and minor-stream trial edges between chosen land cells; never open unknown major rivers or passes.
    es={}
    for e in board['candidate_contacts']:
        a,b=e['a'],e['b']; kind=e['status']
        if a not in hs or b not in hs or kind not in ('ordinary_land_candidate','minor_stream_ford_candidate'): continue
        if not core.integer(e.get('mp_candidate')) or not e['mp_candidate']: continue
        key=core.edge(a,b); old=board['strict_ordinary_edges'].get(key) or board['minor_ford_trial_edges'].get(key)
        if old: es[key]=old.copy()
        else:
            # Same provisional rates as previous map; no assumption of a built road.
            t={hs[a]['terrain'],hs[b]['terrain']}; winter=.5 if 'tundra' in t else 1 if 'desert' in t else .75
            es[key]=dict(mp=e['mp_candidate'],summer=1,winter=winter,fee=.09501567,days=2,classification='trial ordinary land or minor ford')
    adj=core.adjacency(dict(edges=es))
    # Prefer reachable own-faction land and retain relocation audit; don't teleport off-map armies.
    byf=collections.defaultdict(list)
    for h,c in hs.items(): byf[c['controller']].append(h)
    placements={}; blocked=[]; groups=collections.defaultdict(list); relocations=[]
    for k,c in rows.items():
        f=c['faction']; q=cross.get(k,{}); h=q.get('registered_hex')
        if f not in fs or c.get('conditional') or c.get('off_map_delayed') or (h not in coords and f not in special_home):
            blocked.append(dict(army=k,reason='conditional, unquantified, or unlocated')); continue
        site=special_home.get(f) or homes.get((f,h))
        if f in fortsites and f in ('Khazad-dum','Northern Longbeards'):
            site=fortsites[f][1]
        if not site:
            if h in hs and hs[h]['controller']==f and adj.get(h): site=h
            else:
                choices=[x for x in byf[f] if adj.get(x)] or byf[f]
                site=nearest(h,choices)
        if not site or (h in coords and dist(h,site)>12 and (f,h) not in homes and f not in ('Northern Longbeards','Khazad-dum') and f not in special_home):
            blocked.append(dict(army=k,reason='No suitable nearby own land',origin=h,nearest=site,snap_hexes=round(dist(h,site),2) if site else None));continue
        # Keep ordinary non-mountain placement distinct from actual historic settlement coordinates.
        can_activate=not c.get('engines',0) and all((core.integer(v) and v>0) or (p=='mum' and v is not None and abs(v-163/14)<1e-8 and c['units'][p]%14==0) for p,v in c['food_rates'].items())
        # Mumak composite source is representable by loader, but leave inactive until requested.
        status='active' if active and can_activate else 'inactive'
        placements[k]=dict(home=site,hex=site,status=status);groups[(f,site)].append(k)
        if site!=h: relocations.append(dict(army=k,old=h,new=site,snap_hexes=round(dist(h,site),2) if h in coords else None,reason='trial home, not historical deployment'))
    # Coalition access is a trial diplomatic assumption. No neutral passage granted by default.
    factions={}
    for f,r in fs.items():
        side=sides[f]; allies=[g for g in fs if g!=f and sides[g]==side and side!='Neutral']; enemies=[g for g in fs if side!='Neutral' and sides[g]!='Neutral' and sides[g]!=side]
        factions[f]=dict(cash=r['annual_income'],supply=allies,transit=allies,enemies=enemies)
    depots={}; orders=[]; fortresses={}; opening=[]
    def food(k):
        c=rows[k];return round(30*sum(n*(c['food_rates'][p] or 0) for p,n in c['units'].items()))
    # Explicit trial inherited capacity and local market limit. Buy starting half-month from annual tax;
    # never create new combat models, never add yearly tax a second time in March.
    for i,((f,h),ids) in enumerate(sorted(groups.items())):
        q=sum(food(k) for k in ids); modules=max(1,math.ceil(q/100000)); name=f'home-{i:02d}'
        fort=fortsites.get(f)
        if fort and h==fort[1]:
            modules=max(modules,math.ceil(360*fort[2]/100000)); fortresses[name]=dict(owner=f,hex=h,name=fort[0],capacity=fort[2],storage_target=360*fort[2],modules=modules,classification='trial accessible supply site')
        stock=min(q//2,factions[f]['cash'],modules*100000); factions[f]['cash']-=stock
        depots[name]=dict(owner=f,hex=h,modules=modules,stock=stock,market=q)
        opening.append(dict(depot=name,faction=f,hex=h,modules=modules,initial_stock=stock,trial_monthly_market=q,armies=ids))
        orders.append(dict(action='supply_policy',args=dict(depot=name,faction=f,target=0,armies=ids,reserve=0,buy_to=0,buy_assigned=True)))
    # Named forts not at an army home retain unfilled inherited stores, no phantom market.
    for f,(name,h,cap) in fortsites.items():
        if not any(p['hex']==h and p['owner']==f for p in depots.values()):
            key='fort-'+name; m=math.ceil(360*cap/100000);depots[key]=dict(owner=f,hex=h,modules=m,stock=0,market=0);fortresses[key]=dict(owner=f,hex=h,name=name,capacity=cap,storage_target=360*cap,modules=m,classification='trial accessible supply site')
    setup=dict(war=w['id'],year=1693,month=3,hexes=hs,edges=es,factions=factions,depots=depots,placements=placements)
    state=loader.build(catalog,setup,geometry);state['fortresses']=fortresses
    report=dict(classification='TRIAL OPENING ONLY — NOT VERIFIED HISTORICAL CONTROL OR SUPPLY PRODUCTION',columns=len(placements),models=sum(rows[k]['models'] for k in placements),active_columns=sum(p['status']=='active' for p in placements.values()),active_models=sum(rows[k]['models'] for k,p in placements.items() if p['status']=='active'),factions=len(fs),hexes=len(hs),edges=len(es),depot_sites=len(depots),depot_modules=sum(p['modules'] for p in depots.values()),opening_stock=sum(p['stock'] for p in depots.values()),forts=fortresses,blocked=blocked,relocations=relocations,site_notes=notes,opening=opening)
    return setup,state,orders,report

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--dir',type=Path,default=Path(__file__).resolve().parent);p.add_argument('--catalog',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--activate-known',action='store_true');a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
    vals=build(json.loads((a.dir/'extended_board.json').read_text()),json.loads((a.dir/'extended_geometry.json').read_text()),json.loads(a.catalog.read_text()),a.activate_known)
    for name,v in zip(('opening_setup.json','opening_state.json','opening_orders.json','opening_report.json'),vals):(a.out/name).write_text(json.dumps(v,separators=(',',':'))+'\n')
    print(json.dumps({k:v for k,v in vals[-1].items() if k not in ('opening','relocations','site_notes','forts')},indent=2))
