"""Provisional 2x registration diagnostic; NEVER supplies or changes historical inputs.
Intersect recovered source economic polygons with I2026 geometry. Report two area
units and conserve each cell's source area incl. outside/withheld. Model uses
provisional artwork cell centres, not verified marker pixels or true geography.
"""
import argparse, csv, hashlib, json, math
from pathlib import Path
from collections import defaultdict
from shapely.geometry import shape, Polygon, box
from shapely.affinity import affine_transform
from shapely.strtree import STRtree
from shapely import set_precision, intersection, union_all
from shapely.errors import GEOSException

ROOT=Path(__file__).resolve().parents[1]
D=ROOT/"research/proposals/economic_grid_registration_diagnostic_20261202.json"
M=ROOT/"research/reference/idraluna/IDRALUNA_12MI_GRID_MANIFEST.json"
def main(folder,out):
    out.mkdir(parents=True,exist_ok=True)
    d=json.loads(D.read_text()); g=json.loads(M.read_text())
    raw=ROOT/g["source_path"]
    assert hashlib.sha256(raw.read_bytes()).hexdigest()==g["source_sha256"]
    source=folder/"SA3429_Custom_Claim_Cells.geojson"
    assert hashlib.sha256(source.read_bytes()).hexdigest()=="2769b6a7b8da52c9a41bea98adc937f314e6e1be536fb312235d82433f9d0d2c"
    f=next(x for x in d["fits"] if x["mode"]=="fixed2")
    anchors=[p for p in d["points"] if p["status"]!="REPRESENTATIVE_ONLY"]
    # Independently recompute constrained translation in target km.
    offset=[sum(p["target_km"][i]-2*p["source_km"][i] for p in anchors)/len(anchors) for i in (0,1)]
    assert all(abs(a-b)<1e-9 for a,b in zip(offset,f["model"]["offset"]))
    errs=[math.dist([2*x+t for x,t in zip(p["source_km"],offset)],p["target_km"]) for p in anchors]
    assert math.isclose(math.sqrt(sum(x*x for x in errs)/len(errs)),f["fit_stats"]["rms_km"],abs_tol=1e-9)
    pitch=g["center_pitch_px"]; c=g["column_pitch_px"]; ox=g["origin_x_px"]; oy=g["origin_y_px"]
    km_per_px=19.312128/pitch; radius=pitch/math.sqrt(3); factor=2/1000/km_per_px
    W,H=g["source_size"]; frame=box(0,0,W,H)
    precision=0.000001 # pixels; common snapped lattice, not a geographic accuracy claim
    obscured=[box(*z["rect"]) for z in g["obscuration_rects_px"]]
    hexes=[]; ids=[]; statuses=[]
    for q in range(191):
        for row in range(117):
            x=ox+q*c;y=oy+(row-q%2/2)*pitch
            poly=Polygon([(x+radius*math.cos(math.pi*k/3),y+radius*math.sin(math.pi*k/3)) for k in range(6)])
            ids.append(f"I2026-C{q:03d}-R{row:03d}")
            clipped=not frame.covers(poly)
            statuses.append("WITHHELD_BORDER" if clipped else "WITHHELD_OBSCURED" if any(poly.intersects(z) for z in obscured) else "PROVISIONAL_OVERLAP")
            hexes.append(set_precision(poly,precision).intersection(frame,grid_size=precision))
    assert len(hexes)==22347
    grid_union=union_all(hexes,grid_size=precision)
    grid_excess_px2=sum(h.area for h in hexes)-grid_union.area
    assert abs(grid_excess_px2)<0.01,grid_excess_px2
    tree=STRtree(hexes)
    rows=[]; totals=defaultdict(lambda:defaultdict(float)); sector_totals=defaultdict(lambda:defaultdict(float))
    source_total=0; max_rounding_error=0; max_cell_overlap_error=0; withheld_geometry=[]
    for feature in json.loads(source.read_text())["features"]:
        props=feature["properties"];p=shape(feature["geometry"])
        assert p.is_valid and not p.is_empty
        cell=props["Cell ID"]; old=p.area/1e6;source_total+=old
        # Source coordinates metres; y points north, target pixels y south.
        mapped=affine_transform(p,[factor,0,0,-factor,offset[0]/km_per_px,offset[1]/km_per_px])
        assert math.isclose(mapped.area*km_per_px**2,4*old,rel_tol=1e-10)
        before=len(rows)
        try:
            snapped=set_precision(mapped,precision)
            rounded_area=snapped.area*km_per_px**2/4
            max_rounding_error=max(max_rounding_error,abs(rounded_area-old))
            assert abs(rounded_area-old)<0.001,(cell,old,rounded_area)
            covered=0
            for idx in tree.query(snapped,predicate="intersects"):
                idx=int(idx); pix=intersection(snapped,hexes[idx],grid_size=precision).area
                if pix<=1e-8:continue
                area=pix*km_per_px**2/4
                covered+=area
                rows.append({"source_cell":cell,"hex_id":ids[idx],"status":statuses[idx],"source_area_km2":area,"target_nominal_area_km2":4*area,"source_fraction":area/old})
            expected=intersection(snapped,grid_union,grid_size=precision).area*km_per_px**2/4
            max_cell_overlap_error=max(max_cell_overlap_error,abs(covered-expected))
            assert abs(covered-expected)<0.001,(cell,covered,expected)
            assert covered<=old+0.001,(cell,old,covered)
            # Round-off reconciliation only (bounded and reported). Preserve source area exactly.
            if covered>old:
                delta=covered-old
                last=rows[-1];assert last['source_cell']==cell and last['source_area_km2']>delta
                last['source_area_km2']-=delta;last['target_nominal_area_km2']=4*last['source_area_km2'];last['source_fraction']=last['source_area_km2']/old
                covered=old
            remainder=max(0,old-covered)
            if remainder>1e-8:rows.append({"source_cell":cell,"hex_id":"","status":"OUTSIDE_OR_UNCOVERED","source_area_km2":remainder,"target_nominal_area_km2":4*remainder,"source_fraction":remainder/old})
            assert abs(covered+remainder-old)<1e-6
        except (GEOSException, AssertionError) as exc:
            # An invalid or nonconserving intersection is NOT repaired by inventing area.
            del rows[before:]
            rows.append({'source_cell':cell,'hex_id':'','status':'WITHHELD_GEOMETRY','source_area_km2':old,'target_nominal_area_km2':4*old,'source_fraction':1.0})
            withheld_geometry.append({'source_cell':cell,'source_area_km2':old,'reason':str(exc)})
        # No redistribution: unassigned and water labels remain source labels.
        for preset in ("Minimal","Central","Maximal"):
            owner=props[preset+" owner"];sector=props[preset+" sector"]
            totals[preset][owner]+=old
            sector_totals[preset][sector]+=old
    assert len({r["source_cell"] for r in rows})==777
    assert math.isclose(sum(r["source_area_km2"] for r in rows),source_total,abs_tol=1e-4)
    assert len({(r["source_cell"],r["hex_id"]) for r in rows})==len(rows)
    summary={"classification":"CONDITIONAL_CASE","registration_status":"NOT_ADOPTED","cells":777,"grid_cells":len(hexes),"intersections":len(rows),"source_area_km2":source_total,"nominal_transformed_area_km2":4*source_total,"source_area_by_status_km2":{},"gondor_source_area_by_preset":{p:v.get("Gondor",0) for p,v in totals.items()},"sector_source_area_by_preset":sector_totals,"withheld_geometry":withheld_geometry,"precision_px":precision,"grid_excess_px2":grid_excess_px2,"max_rounding_error_source_km2":max_rounding_error,"max_cell_overlap_error_source_km2":max_cell_overlap_error,"offset_km":offset,"fit_rms_km":f["fit_stats"]["rms_km"],"holdout_rms_km":f["leave_one_out_stats"]["rms_km"]}
    for row in rows:
        status=row["status"];summary["source_area_by_status_km2"][status]=summary["source_area_by_status_km2"].get(status,0)+row["source_area_km2"]
    with (out/"provisional_overlap.csv").open("w",newline="") as dest:
        writer=csv.DictWriter(dest,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
    (out/"summary.json").write_text(json.dumps(summary,indent=2)+"\n")
    print("PROVISIONAL_OVERLAP",json.dumps(summary))
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--folder",type=Path,default=Path("/tmp/economic-geometry"))
    p.add_argument("--out",type=Path,default=Path("/tmp/economic-overlap"))
    a=p.parse_args();main(a.folder,a.out)
