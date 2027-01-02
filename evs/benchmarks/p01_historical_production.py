"""Read-only revised P01 audit. Usage: python script v42.zip map81.json p01-site-audit.csv OUTDIR."""
import csv, json, zipfile, hashlib, sys, math
from pathlib import Path
from collections import defaultdict, Counter, deque
archive, mapfile, baseline, out = map(Path,sys.argv[1:])
out.mkdir(parents=True,exist_ok=True)
assert hashlib.sha256(archive.read_bytes()).hexdigest()=="b9cea0191c83242307b15fefe2c4afa4161ae405a784c1298ef794e42a2cecc4"
z=zipfile.ZipFile(archive)
def read(n): return list(csv.DictReader(z.read("economic_review/"+n).decode("utf-8-sig").splitlines()))
def write(n,rows):
    if not rows: return
    with (out/n).open("w",encoding="utf8",newline="") as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def fmt(v): return round(v,6)
def add(d,key,p,g):
    a=d[key];a[0]+=p;a[1]+=g;a[2]+=1
def accum(): return defaultdict(lambda:[0.,0.,0])
m=json.loads(mapfile.read_text(encoding="utf-8-sig"))
assert m["version"]=="v81a"
hexes={h["id"]:h for h in m["hexes"]}; sources={h["sourceId"]:h for h in m["hexes"]}
assert len(sources)==len(hexes)==31128
sites=m["sites"]; home=[s for s in sites if s["id"].startswith("home-")]; assert len(home)==42
actors=m["factions"]
alias={"Rhun":"Rhûn","Lorinand":"Lórinand","Mainland Numenoreans":"Mainland Númenóreans","Native coastal Men of future Umbar":"Native peoples of future Umbar","White Mountains and Calenardhon":"Hostile Mountain Men"}
splits={
 "Longbeard Dwarves":{"Iron Hills":"Iron Hills","Khazad-dum":"Khazad-dûm","Northern Longbeards":"Northern Longbeards"},
 "Northern Orcs":{"Iron Hills Orcs":"Iron Hills Orcs","Northern mountain Orcs":"Northern mountain Orcs"},
 "Native Men of the Southern Westlands":{a:a for a in ["Central Anduin frontier Men","Harondor Men","Lower Anduin Men","Western coastal Men"]}|{"Men of Anorien and Ithilien":"Men of Anórien and Ithilien"},
 "Men of Minhiriath and Enedwaith":{a:a for a in ["Dunlending ancestors","Men of Eryn Vorn"]},
 "Native Eriador Men":{"Bruinen valley local inhabitants":"Bruinen valley local inhabitants"}
}
# Only historical account jurisdiction authorizes a source pool. Source cohort subdivisions
# are disjoint; contemporary ownership matters for legal reach, not creation of harvest.
def region(r):
    a=r["account_actor"];h=sources.get(r["hex"])
    if a=="Harad":
        o=h["owner"] if h else None
        return o if o in ("Near Harad","Far Harad") else "Harad unresolved split"
    return splits.get(a,{}).get(r["source_group"],alias.get(a,a))
macro=accum(); prior=accum(); withheld=accum(); sub=accum(); submacro={}; cells=accum(); attribution=accum()
for r in read("v39/hex_source_hybrid.csv"):
    p,g=float(r["population"]),float(r["grain_t"]);case=r["case"]
    if r["eligibility"]!="included":
        if case=="hybrid": add(withheld,(r["eligibility"],r["primary_claim"]),p,g)
        continue
    a=r["account_actor"]
    if case=="regional_prior": add(prior,a,p,g); continue
    k=region(r)
    assert k in actors or k=="Harad unresolved split",k
    add(macro,a,p,g);add(sub,k,p,g);add(cells,(k,r["hex"]),p,g);add(attribution,(a,k,r["source_group"]),p,g)
    assert submacro.setdefault(k,a)==a
official={r["actor"]:r for r in read("v39/jurisdiction_accounts.csv") if r["case"]=="hybrid"}
for a,r in official.items():
    p,g,_=macro[a]
    assert abs(p-float(r["population"]))<.05,(a,p,r)
    assert abs(g-float(r["grain_t"]))<.05,(a,g,r)
assert abs(sum(x[0] for x in sub.values())-sum(x[0] for x in macro.values()))<.01
assert abs(sum(x[1] for x in sub.values())-sum(x[1] for x in macro.values()))<.01
RATE=.163477; RATION=.00085; COLLECT=.2
# Central retains archived v39/v43h civilian cereal scenario; stress dietary share
# and crop retention independently of troops. No claim that these are confidence intervals.
cases={"stress":(.55,1.),"central":(.70,.75),"favorable":(.80,.50)}
def calc(p,g,u,c):
    usable=g*u; civil=p*RATE*c; net=usable-civil
    return usable,civil,net,max(0,-net),max(0,net)*COLLECT
def details(p,g):
    res={}
    for k,(u,c) in cases.items():
        for name,v in zip(["usable_cereal_t","civilian_cereal_t","balance_t","minimum_cereal_import_t","procurement_ceiling_t"],calc(p,g,u,c)):
            res[k+"_"+name]=fmt(v)
    return res
output=[]
for a,r in official.items():
    p,g,n=macro[a]; pp,pg,_=prior[a]
    row={"archive_jurisdiction":a,"status":"conditional historical transfer" if n else "unknown; archive has no included quantitative account","resident_proxy":fmt(p) if n else "", "annual_net_seed_cereal_t":fmt(g) if n else "", "source_rows":n,"regional_prior_population":fmt(pp) if n else "","regional_prior_grain_t":fmt(pg) if n else ""}
    row.update(details(p,g) if n else {k:"" for k in details(0,0)})
    output.append(row)
write("p01r-macro-production.csv",output)
# Legality screen for a depot owner's catchment: both transit and supply or alliance,
# no hostile occupation/siege and no impassable edge. This is an audit, not a freight booking.
rels={(r["a"],r["b"]):r["kind"] for r in m["relations"]}
rels.update({(b,a):v for (a,b),v in list(rels.items())})
def relation(a,b): return "allied" if a==b else rels.get((a,b),"neutral")
grants={(r["actor"],r["owner"]) for r in m["permissions"] if r["transit"] and r["supply"]}
def legal(a,b):
    return b is not None and (relation(a,b)=="allied" or (relation(a,b)!="hostile" and (a,b) in grants))
blocked={frozenset(b) for b in m["blocked"]}
occupied=defaultdict(set)
for g in m["groups"]: occupied[g["hex"]].add(g["owner"])
sitebyid={s["id"]:s for s in sites}
siege={sitebyid[s["site"]]["hex"] for s in m["sieges"] if s["status"]=="active"}
dirs=((1,0),(1,-1),(0,-1),(-1,0),(-1,1),(0,1))
def bfs(s):
    a=s["owner"]
    def passable(k):
        h=hexes.get(k)
        return h and m["rules"]["terrainCost"][h["terrain"]] is not None and legal(a,h["owner"]) and k not in siege and all(relation(a,b)!="hostile" for b in occupied[k])
    origin=s["hex"]
    if not passable(origin): return {}
    dist={origin:0};q=deque([origin])
    while q:
        k=q.popleft();h=hexes[k]
        for dq,dr in dirs:
            j=f'{h["q"]+dq},{h["r"]+dr}'
            if j not in dist and frozenset((k,j)) not in blocked and passable(j):
                dist[j]=dist[k]+1;q.append(j)
    return dist
routes={s["id"]:bfs(s) for s in home}
# Subregion and macro balance restriction: preserve civilians in all umbrella
# subregions before any military procurement. Near/Far Harad independent.
# No deficit gets positive production by virtue of another region's harvest.
pools={}
for k,(p,g,n) in sub.items():
    a=submacro[k]
    pools[k]=k if a=="Harad" else a
raw={k:calc(p,g,*cases["central"])[4] for k,(p,g,n) in sub.items()}
pool_pop=accum(); pool_raw=defaultdict(float)
for k,(p,g,n) in sub.items():
    add(pool_pop,pools[k],p,g);pool_raw[pools[k]]+=raw[k]
pool_limit={a:calc(p,g,*cases["central"])[4] for a,(p,g,n) in pool_pop.items()}
ceiling={k:raw[k]*min(1,pool_limit[pools[k]]/pool_raw[pools[k]]) if pool_raw[pools[k]] else 0 for k in sub}
# Local harvest cells with positive balances are the weighted source of remaining
# procurement. Include unassigned cells in denominator; never redistribute their share.
weights=defaultdict(float)
for (k,i),(p,g,n) in cells.items(): weights[k]+=max(0,calc(p,g,*cases["central"])[2])
allocation=accum(); amt=defaultdict(float); direct=defaultdict(float); catch=Counter()
for (k,i),(p,g,n) in sorted(cells.items()):
    h=sources.get(i);eligible=[]
    if h and k!="Harad unresolved split":
        for s in home:
            a=s["owner"]
            # Only own account or residual umbrella with explicit reciprocal rights.
            if a!=k and not (k in splits and submacro.get(a)==k and legal(a,k) and legal(k,a)): continue
            d=routes[s["id"]].get(h["id"])
            if d is not None: eligible.append((d,s["id"]))
    d,sid=min(eligible) if eligible else (None,"UNALLOCATED")
    add(allocation,(k,sid),p,g)
    catch[k,sid]+=1
    value=ceiling[k]*max(0,calc(p,g,*cases["central"])[2])/weights[k] if weights[k] else 0
    amt[k,sid]+=value
    if d is not None and d<=m["rules"]["freightRange"]:direct[k,sid]+=value
for k,v in ceiling.items(): assert abs(sum(x for (a,b),x in amt.items() if a==k)-v)<.01
allocrows=[]
for (k,sid),(p,g,n) in sorted(allocation.items()):
    allocrows.append({"region":k,"depot":sid,"unique_region_source_hexes":catch[k,sid],"resident_proxy":fmt(p),"annual_net_seed_cereal_t":fmt(g),"recurring_procurement_t_potential":fmt(amt[k,sid]),"within_existing_direct_range_t":fmt(direct[k,sid]),"beyond_direct_range_t":fmt(amt[k,sid]-direct[k,sid]) if sid!="UNALLOCATED" else 0})
write("p01r-catchments.csv",allocrows)
with baseline.open(encoding="utf-8-sig") as f: old={x["id"]:x for x in csv.DictReader(f)}
depotrows=[]
for s in sites:
    sid=s["id"]; b=old[sid]; known=sid.startswith("home-")
    assert b["faction"]==s["owner"] and int(b["production"])==s["production"] and b["hex"]==s["hex"]
    potentially=sum(v for (k,j),v in amt.items() if j==sid)
    immediate=sum(v for (k,j),v in direct.items() if j==sid)
    p=math.floor(immediate/RATION/12) if known else 0
    pot=math.floor(potentially/RATION/12) if known else 0
    demand=int(b["monthly_demand"]); carry=int(b["opening_group_stock"])
    depotrows.append({"site":sid,"owner":s["owner"],"kind":b["type"],"hex":s["hex"],"v81_monthly_rations":s["production"],"candidate_direct_monthly_rations":p if known else "","candidate_eventual_monthly_rations_ceiling":pot if known else "","current_monthly_demand":demand,"candidate_direct_margin":p-demand if known else "", "existing_depot_stock":s["stock"],"existing_carried_stock":carry,"existing_capacity":s["capacity"],"two_month_candidate_reserve":2*p if known else "","two_month_reserve_covers_existing_carry":2*p>=carry if known else "","four_month_capacity_min100000":max(100000,4*p) if known else "","status":"screened candidate not implemented" if known else "conditional/delayed; no new production or rights"})
write("p01r-depot-production.csv",depotrows)
actorrows=[]
for k in actors+["Harad unresolved split"]:
    known=k in sub; p,g,n=sub[k] if known else (0,0,0); a=submacro.get(k,"")
    homes=[r for r in depotrows if r["owner"]==k and r["kind"]=="home"]
    row={"region":k,"archive_jurisdiction":a,"status":"conditional mapped estimate" if known else "unknown / conditional / no separate account","resident_proxy":fmt(p) if known else "","annual_net_seed_cereal_t":fmt(g) if known else "","source_rows":n if known else "", "home_depots":len(homes)}
    row.update(details(p,g) if known else {a:"" for a in details(0,0)})
    row.update({"central_capped_procurement_t":fmt(ceiling[k]) if known else "", "central_unallocated_procurement_t":fmt(amt[k,"UNALLOCATED"]) if known else "", "current_home_monthly_rations":sum(r["v81_monthly_rations"] for r in homes),"candidate_direct_home_monthly_rations":sum(r["candidate_direct_monthly_rations"] for r in homes),"candidate_eventual_home_monthly_rations_ceiling":sum(r["candidate_eventual_monthly_rations_ceiling"] for r in homes),"current_home_monthly_demand":sum(r["current_monthly_demand"] for r in homes)})
    actorrow=row;actorrows.append(actorrow)
write("p01r-region-production.csv",actorrows)
write("p01r-withheld-geography.csv",[{"eligibility":a,"primary_claim":b,"resident_proxy":fmt(p),"annual_net_seed_cereal_t":fmt(g),"source_rows":n} for (a,b),(p,g,n) in sorted(withheld.items())])
# Auditable source origin and historical versions; origin and destination
# tables are alternate dimensions of the same economic quantities, not additive.
write("p01r-source-attribution.csv",[{"archive_jurisdiction":a,"region":k,"source_group":g,"resident_proxy":fmt(p),"annual_net_seed_cereal_t":fmt(t),"source_rows":n} for (a,k,g),(p,t,n) in sorted(attribution.items())])
write("p01r-v29-source-groups.csv",read("v29/source_group_balance.csv"))
versions=[]
for version in ("v21","v22"):
    for r in read("affiliation_economy_"+version+".csv"):
        versions.append({"version":version,"geography":"political affiliation","region":r["affiliation"],"resident_proxy":r[version+"_resident_proxy"],"grain_proxy_t":r[version+"_grain_proxy"],"scope":"earlier historical proxy, not adopted v39 jurisdiction"})
for r in read("geographic_economy_v22.csv"):
    versions.append({"version":"v22","geography":"geographic identity","region":r["geographic_identity"],"resident_proxy":r["resident_proxy"],"grain_proxy_t":r["grain_proxy"],"scope":"alternative geography; do not add to political affiliations"})
for r in read("v38/old_model_land_screen.csv"):
    versions.append({"version":"v38 "+r["case"],"geography":"source cohort land screen","region":r["actor"],"resident_proxy":r["population"],"grain_proxy_t":r["grain_after_t"],"scope":r["warning"]})
write("p01r-earlier-version-comparison.csv",versions)
# Opening geography denominator, separate from source-cohort footprints (which
# overlap where mixed source cohorts occupy one hex; never sum those footprints).
land=Counter((h["owner"],h["terrain"]) for h in m["hexes"] if m["rules"]["terrainCost"][h["terrain"]] is not None)
terrains=sorted(k for k,v in m["rules"]["terrainCost"].items() if v is not None)
area_km2=math.sqrt(3)/2*(12*1.609344)**2
geo=[]
for k in actors:
    ns={t:land[k,t] for t in terrains}
    geo.append({"region":k,"opening_passable_owned_hexes":sum(ns.values()),"area_km2_conditional_12mile_center_spacing":fmt(sum(ns.values())*area_km2),**ns,"note":"political map area, not sown land or exact settlement boundary"})
write("p01r-opening-geography.csv",geo)
# Preserve earlier source-specific physical land, population and trade evidence,
# not new resource credits. Their original geography and assumptions differ.
for src,dst in [
 ("v33/regional_land_capacity.csv","p01r-archived-land-capacity.csv"),
 ("v39/population_food_sensitivity.csv","p01r-archived-population-sensitivity.csv"),
 ("v39/trade_summary.csv","p01r-archived-trade-sensitivity.csv"),
 ("v39/jurisdiction_accounts.csv","p01r-archived-fiscal-accounts.csv")]:
    write(dst,read(src))
# Trace distinct historical food comparators as archived, without conversion or addition.
non=[]
for fn,kind in [("v35/agrarian_physical_livestock.csv","English agrarian alternative"),("v33/mixed_pastoral_livestock_output.csv","mixed pastoral alternative"),("v41/harad_noncereal_food.csv","Tunisia noncereal alternative")]:
    for r in read(fn):
        if "harad_noncereal" in fn:
            if r["method"]!="crop_ratio" or float(r["oil_retention"])!=.2: continue
            non.append({"source_file":fn,"region":"Harad unsplit","scenario":kind,"commodity":r["commodity"],"gross":r["conditional_harad_gross_t"],"unit":"t/year","edible":r["conditional_edible_t"],"scope":r["scope"]})
        elif "agrarian" in fn:
            for col,unit in [("milk_l","L/year"),("meat_kg_total","kg/year")]:
                non.append({"source_file":fn,"region":r["actor"],"scenario":kind+"; population "+r["population_proxy"],"commodity":col,"gross":r[col],"unit":unit,"edible":"","scope":r["scope"]})
        else:
            for col in ("milk_t_aggregate_ratio","meat_t_total"):
                non.append({"source_file":fn,"region":r["actor"],"scenario":kind+"; "+r["settled_analogue"]+" "+r["output_comparator_year"],"commodity":col,"gross":r[col],"unit":"t/year","edible":"","scope":r["scope"]})
write("p01r-noncereal-comparators.csv",non)
# Harad density sensitivity: whole-claim proxy population not scope-matched to included
# cereal; explicitly illustrative, no depot credit.
harad=macro["Harad"][1];sens=[]
for r in read("v41/harad_regional_population.csv"):
    p=float(r["conditional_population"]); usable,civil,net,imports,proc=calc(p,harad,*cases["central"])
    sens.append({"buffer_miles":r["dry_hex_water_buffer_miles"],"denser_density_km2":r["denser_density_km2"],"arid_density_km2":r["arid_density_km2"],"whole_claim_population_proxy":p,"fixed_included_grain_t":fmt(harad),"illustrative_central_balance_t":fmt(net),"scope":"whole claims population vs included land grain; not adopted or allocated"})
write("p01r-harad-density-sensitivity.csv",sens)
# Conservation checks and baseline comparisons.
included_p=sum(x[0] for x in macro.values());included_g=sum(x[1] for x in macro.values())
withheld_p=sum(x[0] for x in withheld.values());withheld_g=sum(x[1] for x in withheld.values())
assert sum(r["candidate_direct_monthly_rations"] for r in depotrows if r["kind"]=="home")<=sum(ceiling.values())/RATION/12
summary={"historical_archive_sha256":hashlib.sha256(archive.read_bytes()).hexdigest(),"historical_case":"v39 hybrid in v42","included_population":fmt(included_p),"included_cereal_t":fmt(included_g),"withheld_population":fmt(withheld_p),"withheld_cereal_t":fmt(withheld_g),"site_count":len(sites),"home_count":len(home),"actors":len(actors),"known_region_rows":len(sub),"baseline_home_monthly_rations":sum(s["production"] for s in home),"candidate_direct_home_monthly_rations":sum(r["candidate_direct_monthly_rations"] for r in depotrows if r["kind"]=="home"),"candidate_eventual_home_monthly_rations_ceiling":sum(r["candidate_eventual_monthly_rations_ceiling"] for r in depotrows if r["kind"]=="home"),"monthly_demand":sum(r["current_monthly_demand"] for r in depotrows),"home_sites_with_direct_shortfall":sum(r["candidate_direct_margin"]<0 for r in depotrows if r["kind"]=="home"),"home_sites_carry_exceeds_two_month_candidate":sum(not r["two_month_reserve_covers_existing_carry"] for r in depotrows if r["kind"]=="home"),"annual_procurement_cap_t":fmt(sum(ceiling.values())),"annual_assigned_potential_t":fmt(sum(v for (a,b),v in amt.items() if b!="UNALLOCATED")),"annual_unallocated_t":fmt(sum(v for (a,b),v in amt.items() if b=="UNALLOCATED")),"annual_direct_t":fmt(sum(direct.values()))}
(out/"p01r-summary.json").write_text(json.dumps(summary,indent=2)+"\n",encoding="utf8")
print(json.dumps(summary,indent=2))



