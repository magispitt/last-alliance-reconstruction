"""Read-only checkpoint grid inventory; recursively inspect nested ZIPs in memory."""
import io,re,json,hashlib,csv
from zipfile import ZipFile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def inspect(z,prefix='',depth=0):
    print('ARCHIVE',depth,prefix.split('::')[-2] if prefix else 'ROOT','MEMBERS',len(z.infolist()))
    for i in z.infolist():
        name=prefix+i.filename
        if i.is_dir():continue
        print('MEMBER',depth,i.filename,i.file_size)
        if re.search(r'idraluna|hex.?index|hex.?grid|hex.?cell|map.*\\.(png|jpg|geojson|csv)|grid.*\\.(csv|json|geojson)|cell.*geometry',i.filename,re.I):
            print('GRID_MATCH',name,i.file_size)
            if i.filename.lower().endswith(('.csv','.json','.md','.txt')) and i.file_size<10000000:
                data=z.read(i)
                print('GRID_SHA',hashlib.sha256(data).hexdigest(),'LINES',data.count(b'\n'),'HEAD',data[:1300].decode('utf-8',errors='replace').replace('\n',' | '))
            elif i.filename.lower().endswith('.png'):
                data=z.read(i)
                print('GRID_SHA',hashlib.sha256(data).hexdigest(),'PNG_WIDTH_HEIGHT',int.from_bytes(data[16:20],'big'),int.from_bytes(data[20:24],'big'))
        if i.filename.lower().endswith('.zip') and depth<64 and i.file_size<150000000:
            with ZipFile(io.BytesIO(z.read(i))) as nested:inspect(nested,name+'::',depth+1)
if __name__=='__main__':
    with ZipFile('/tmp/last_alliance_reconstruction_cumulative.zip') as z:inspect(z)
