import gzip,json,glob,sys
D=sys.argv[1]
G={'1693':["Lindon","Eregion","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"],'3429':["Gondor","Arnor","Lindon","Imladris","Lórinand","Greenwood","Khazad-dûm","Men of the Mountains"]}
def L(d,fs):return sum(d.get(f,0) for f in fs)
for f in sorted(glob.glob(D+'/*.jsonl.gz')):
    rows=[json.loads(l) for l in gzip.open(f,'rt')];s=f.split('/')[-1].split('.')[0];g=G[s[:4]];a,z=rows[0],rows[-1];b=z['battles'];T=sum(a['land'].values())
    ev=['Mordor']+[x for x,k in z['mordor'] if k=='allied']
    mb=[x for x in b if any('Mordor' in y for y in x['sides'])];gb=[x for x in mb if any(set(y)&set(g) for y in x['sides'])]
    w=lambda B:sum(1 for x in B if x['won'] is not None and 'Mordor' in x['sides'][x['won']])
    dead=lambda fs:sum(sum(z['lost'].get(q,{}).values()) for q in fs)
    print(s,'t',z['t'],z['end']['kind'],'| land M+allies %.0f>%.0f%% good %.0f>%.0f%%'%(100*L(a['land'],['Mordor'])/T,100*L(z['land'],ev)/T,100*L(a['land'],g)/T,100*L(z['land'],g)/T),'| men Mordor %dk>%dk good %dk>%dk'%(a['men']['Mordor']/1e3,z['men'].get('Mordor',0)/1e3,L(a['men'],g)/1e3,L(z['men'],g)/1e3),'| lost Mordor %dk good %dk all %dk'%(dead(['Mordor'])/1e3,dead(g)/1e3,dead(z['lost'])/1e3),'| battles',len(b),'M',len(mb),'won',w(mb),'vs good',len(gb),w(gb),'last',max([x['turn'] for x in gb],default=None),'| allies',ev[1:])
    if len(sys.argv)>2:
        print('   taken',[(p,o[:9],n[:9]) for p,o,n,pr in z['taken'] if set([o,n])&set(g+['Mordor'])])
