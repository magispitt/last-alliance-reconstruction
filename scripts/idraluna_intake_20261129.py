"""Read-only intake of owner-uploaded Idraluna raster; do not alter original."""
import hashlib,json,base64,io
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'12mi_middle_earth.png'
data=p.read_bytes()
with Image.open(io.BytesIO(data)) as im:
    im.verify()
with Image.open(io.BytesIO(data)) as im:
    print('MAP_META',json.dumps({'filename':p.name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'size':im.size,'mode':im.mode,'format':im.format,'info_keys':sorted(im.info)}))
    # Private workflow log preview for direct visual verification.
    preview=im.convert('RGB');preview.thumbnail((1000,1000))
    buf=io.BytesIO();preview.save(buf,format='JPEG',quality=72)
    b64=base64.b64encode(buf.getvalue()).decode()
    for i in range(0,len(b64),3000):print('MAP_PREVIEW_CHUNK',i//3000,b64[i:i+3000])
