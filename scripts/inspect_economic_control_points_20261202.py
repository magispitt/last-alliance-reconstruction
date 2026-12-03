"""Extract named point candidates from the verified fictional GIS, without claiming registration."""
import argparse, json, sqlite3, struct, re, unicodedata
from pathlib import Path
from shapely import wkb

def norm(s):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD",s.casefold()).encode("ascii","ignore").decode())
def point(blob):
    assert blob[:2]==b"GP"
    env=(blob[3]>>1)&7
    assert env in (0,1,2,3,4)
    off=8+{0:0,1:32,2:48,3:48,4:64}[env]
    return wkb.loads(blob[off:])
def main(folder):
    targets=["Minas Tirith","Minas Anor","Minas Morgul","Minas Ithil","Osgiliath","Barad-dur","Pelargir","Rivendell","Imladris","Morannon","Black Gate","Caras Galadhon","Edoras","Dol Amroth","Isengard","Orthanc","Bree","Hobbiton","Erebor","Dale","Mithlond","Grey Havens","Tharbad"]
    found=[];schema={}
    with sqlite3.connect(folder/"Middle_Earth_geo_data.gpkg") as db:
        db.row_factory=sqlite3.Row
        for tab,col in db.execute("select table_name,column_name from gpkg_geometry_columns where geometry_type_name='POINT'"):
            schema[tab]=[dict(x) for x in db.execute('pragma table_info("'+tab+'")')]
            for row in db.execute('select * from "'+tab+'"'):
                names=[(k,row[k]) for k in row.keys() if isinstance(row[k],str) and any(norm(t)==norm(row[k]) for t in targets)]
                if not names:continue
                g=point(row[col])
                if not g.is_empty and g.geom_type=="Point":
                    found.append({"layer":tab,"names":names,"x":g.x,"y":g.y})
    data={"classification":"SOURCE_OBSERVATION","point_candidates":found,"schema":schema,"registration_status":"NOT_FITTED"}
    (folder/"point_candidates.json").write_text(json.dumps(data,indent=2)+"\n")
    print("POINT_CANDIDATES",json.dumps(data))
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--folder",type=Path,default=Path("/tmp/economic-geometry"));main(p.parse_args().folder)
