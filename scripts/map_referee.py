"""Explicit setup adjudication. Geometry and map evidence are NOT automatic permission.
Apply before play, on a copy. In-play changes remain a distinct campaign mechanic.
"""
import argparse,copy,json
from pathlib import Path
import campaign_session as session
core=session.core
check=core.check


def apply(state,board,decisions):
    check(state['phase']=='closed' and not state.get('battles') and not state.get('shipments') and not state.get('conservation'),'Opening-state adjudication only')
    check(set(decisions)<= {'hexes','edges','diplomacy'},'Unknown decision type')
    s=copy.deepcopy(state);cells={c['id']:c for c in board['hexes']};contacts={core.edge(e['a'],e['b']):e for e in board['candidate_contacts']}
    for h,row in decisions.get('hexes',{}).items():
        check(h in cells and isinstance(row.get('reason'),str) and row['reason'].strip(),'Registered hex and reason required')
        check(set(row)<= {'owner','controller','terrain','reason'},'Unexpected hex fields')
        owner,controller=row['owner'],row['controller'];terrain=row.get('terrain',cells[h].get('terrain_candidate'))
        check(owner in s['factions'] or owner is None,'Unknown owner');check(controller in s['factions'] or controller is None,'Unknown controller')
        check(terrain in ('open','forest','hills','wetland','tundra','desert','desolation','mountain'),'Non-land or unreviewed terrain')
        check(cells[h].get('status')!='excluded','Excluded map margin')
        # No overwriting home or depot control behind the player's back.
        check(all(a['faction']==controller for a in s['armies'].values() if a['home']==h),'Army home would lose control')
        check(all(p['owner']==controller for p in s['depots'].values() if p['hex']==h),'Depot would lose control')
        s['hexes'][h]=dict(owner=owner,controller=controller,terrain=terrain,basis='explicit referee setup decision',reason=row['reason'])
    for e in decisions.get('edges',[]):
        a,b=e['a'],e['b'];k=core.edge(a,b);check(k in contacts and a in s['hexes'] and b in s['hexes'],'No registered candidate contact or missing endpoint')
        check(isinstance(e.get('reason'),str) and e['reason'].strip(),'Explain crossing/pass decision')
        check(set(e)<= {'a','b','mp','summer','winter','fee','days','reason'},'Unexpected edge fields')
        # Explicit numeric values even for ordinary routes; all unreviewed barriers remain closed.
        edge={k:e[k] for k in ('mp','summer','winter','fee','days')};edge.update(classification='explicit referee setup decision',reason=e['reason']);s['edges'][core.edge(a,b)]=edge
    for d in decisions.get('diplomacy',[]):
        f,g,kind,allow=d['faction'],d['other'],d['kind'],d['allow'];check(f in s['factions'] and g in s['factions'] and f!=g and kind in ('transit','supply','enemies') and type(allow)is bool,'Invalid permission');check(isinstance(d.get('reason'),str) and d['reason'].strip(),'Explain permission');v=set(s['factions'][f].get(kind,[]));v.add(g) if allow else v.discard(g);s['factions'][f][kind]=sorted(v)
    core.validate(s);s.setdefault('referee_setup_decisions',[]).append(copy.deepcopy(decisions));return s


def selftest():
    s=core.demo();b={'hexes':[dict(id=h,terrain_candidate='open',status='candidate') for h in s['hexes']]+[dict(id='g',terrain_candidate='mountain',status='candidate')],'candidate_contacts':[dict(a='f',b='g',status='mountain_pass_review')]}
    d=dict(hexes={'g':dict(owner='B',controller='B',terrain='mountain',reason='trial pass site')},edges=[dict(a='f',b='g',mp=6,summer=1,winter=.25,fee=.09501567,days=3,reason='explicit trial pass')]);r=apply(s,b,d);assert 'f|g' in r['edges'] and 'g' not in s['hexes']
    try:apply(s,b,dict(edges=[dict(a='a',b='g',mp=2,summer=1,winter=1,fee=0,days=1,reason='not a contact')]))
    except ValueError:pass
    else:raise AssertionError('Invalid contact accepted')
    try:apply(s,b,dict(hexes={'a':dict(owner='B',controller='B',reason='invalid takeover')}))
    except ValueError:pass
    else:raise AssertionError('Army home reassigned')
    print('PASS: explicit setup authorization, no geometry bypass, protected army homes')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--selftest',action='store_true');p.add_argument('--state',type=Path);p.add_argument('--board',type=Path);p.add_argument('--decisions',type=Path);p.add_argument('--out',type=Path);a=p.parse_args()
    if a.selftest:selftest()
    else:
        if not all((a.state,a.board,a.decisions,a.out)):p.error('state, board, decisions and out required')
        s,b,d=(json.loads(x.read_text()) for x in (a.state,a.board,a.decisions));a.out.write_text(json.dumps(apply(s,b,d),separators=(',',':'))+'\n')
