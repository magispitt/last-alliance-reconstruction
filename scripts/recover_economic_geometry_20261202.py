"""Recover the exact original economic geometry without altering the archive.
Requires a verified reassembled checkpoint, shapely, rasterio, and pyproj.
Outputs diagnostic metadata and recovered source files, not a registered overlay.
"""
import argparse,csv,hashlib,io,json,sqlite3
from pathlib import Path
from zipfile import ZipFile
from shapely.geometry import shape
from shapely.ops import unary_union
import rasterio

ROOT=Path(__file__).resolve().parents[1]
WANTED={
 "outputs/SA3429_Custom_Claim_Cells.geojson",
 "outputs/SA3429_ATOMIC_SCENARIO_CELLS.geojson",
 "outputs/SA3429_SUBAREA_CLAIMS.geojson",
 "outputs/SA3429_STUDY_DOMAIN.geojson",
 "outputs/SA3429_Custom_Claim_Cells.csv",
 "outputs/SA3429_Step2_Cell_Terrain.csv",
 "outputs/SA3429_Step2_Atomic_Cell_IDs_400m.tif",
 "outputs/SA3429_Step2_GIS_QA.json",
 "sources/Middle_Earth_geo_data.gpkg",
 "results/SA3429_777_Cell_First_Shots_All_Presets.csv",
 "sources/SA3429_Custom_Claim_Cells.geojson",
 "scripts/build_la_custom_cells.py",
 "scripts/measure_subareas.py",
}
def recover(z,out,manifest,prefix="",depth=0):
    for i in z.infolist():
        if i.is_dir():continue
        name=i.filename
        if name in WANTED:
            data=z.read(i); basename=Path(name).name
            dest=out/basename
            if dest.exists():assert dest.read_bytes()==data,basename
            else:dest.write_bytes(data)
            manifest.setdefault(basename,{"sha256":hashlib.sha256(data).hexdigest(),"bytes":len(data),"members":[]})["members"].append(prefix+name)
        if name.lower().endswith(".zip"):
            assert depth<64 and i.file_size<150_000_000
            with ZipFile(io.BytesIO(z.read(i))) as child:
                recover(child,out,manifest,prefix+name+"::",depth+1)

def describe_geo(path):
    d=json.loads(path.read_text());fs=d["features"]
    gs=[shape(f["geometry"]) for f in fs]
    valid=sum(g.is_valid for g in gs);nonempty=sum(not g.is_empty for g in gs)
    keys=sorted(set().union(*(f["properties"] for f in fs)))
    ids={k:len({str(f["properties"].get(k)) for f in fs}) for k in keys if "id" in k.lower()}
    result={"features":len(fs),"crs":d.get("crs"),"types":sorted({g.geom_type for g in gs}),"valid":valid,"nonempty":nonempty,"keys":keys,"id_unique_counts":ids,"first_properties":fs[0]["properties"],"bounds":[min(g.bounds[0] for g in gs),min(g.bounds[1] for g in gs),max(g.bounds[2] for g in gs),max(g.bounds[3] for g in gs)]}
    if valid==len(gs) and nonempty==len(gs):
        result["geometry_sum_area_native_units_squared"]=sum(g.area for g in gs)
        result["geometry_union_area_native_units_squared"]=unary_union(gs).area
    return result
def describe_csv(path):
    with path.open(newline="",encoding="utf-8-sig") as f:
        r=csv.DictReader(f);rows=list(r)
    return {"rows":len(rows),"fields":r.fieldnames,"first":rows[0],"id_unique_counts":{k:len({z[k] for z in rows}) for k in r.fieldnames if "id" in k.lower()}}

def main(out,archive):
    out.mkdir(parents=True,exist_ok=True)
    manifest={}
    with ZipFile(archive) as z:recover(z,out,manifest)
    expected={Path(n).name for n in WANTED}
    assert expected==set(manifest),expected-set(manifest)
    result={"archive_sha256":hashlib.sha256(archive.read_bytes()).hexdigest(),"files":manifest,"geometry":{},"tables":{}}
    assert result["archive_sha256"]==json.loads((ROOT/"checkpoints/MANIFEST.json").read_text())["sha256"]
    for p in sorted(out.glob("*.geojson")):result["geometry"][p.name]=describe_geo(p)
    for p in sorted(out.glob("*.csv")):result["tables"][p.name]=describe_csv(p)
    with rasterio.open(out/"SA3429_Step2_Atomic_Cell_IDs_400m.tif") as ds:
        result["raster"]={"crs":str(ds.crs),"transform":list(ds.transform),"bounds":list(ds.bounds),"size":[ds.width,ds.height],"nodata":ds.nodata}
    with sqlite3.connect(out/"Middle_Earth_geo_data.gpkg") as db:
        result["gpkg"]={"contents":db.execute("select table_name,data_type,identifier,srs_id,min_x,min_y,max_x,max_y from gpkg_contents").fetchall(),"geometry_columns":db.execute("select table_name,column_name,geometry_type_name,srs_id from gpkg_geometry_columns").fetchall(),"srs":db.execute("select srs_id,srs_name,organization,organization_coordsys_id,definition from gpkg_spatial_ref_sys").fetchall()}
    custom=result["geometry"]["SA3429_Custom_Claim_Cells.geojson"]
    assert custom["features"]==777,custom
    assert result["tables"]["SA3429_Custom_Claim_Cells.csv"]["rows"]==777
    assert result["tables"]["SA3429_Step2_Cell_Terrain.csv"]["rows"]==777
    # No transformation until common control points, CRS and residuals are independently checked.
    result["registration_status"]="WITHHELD_NO_CONTROL_POINT_FIT"
    (out/"recovery_summary.json").write_text(json.dumps(result,indent=2,default=str)+"\n")
    print("ECONOMIC_GEOMETRY_RECOVERY",json.dumps(result,default=str))
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--out",type=Path,default=Path("/tmp/economic-geometry"))
    p.add_argument("--archive",type=Path,default=Path("/tmp/last_alliance_reconstruction_cumulative.zip"))
    a=p.parse_args();main(a.out,a.archive)
