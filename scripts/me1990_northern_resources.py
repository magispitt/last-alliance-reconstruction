"""Conservative northern resource crosswalk, without assigning disputed territory.
Uses frozen first-order source and existing allocator on assigned subset only.
Full board remains unchanged; withheld cells have no authorized resource amount.
"""
import argparse,copy,csv,json
from collections import Counter
from pathlib import Path
from build_me1990_caradhras import main as build_map
from me1990_lower_anduin_resources import main as prior
from me1990_branching_resources import build,write,ROOT,PRESETS

def candidate(t,stage):
    q,r=t['column'],t['visible_row']
    if t['id']=='I2026-C092-R040':
        return 'IM01','N03 Imladris registered site; whole-cell proxy'
    if t['id']=='I2026-C102-R054':
        return 'LO01','N09 representative Lorinand site, not attested royal capital'
    if t['owner']!='Independent':
        return None,'Unreviewed exercise owner'
    if stage=='east' and r<=55:
        return 'NE03','N07 east-bank upper Vales exercise strip; provisional geographic association'
    if stage=='east' and 59<=r<=67:
        return 'NE05','Brown Lands broad southern strip; source scenario association only, no historical crop adoption'
    if stage=='high' and q>=109:
        return 'NE03','N06/N07 west-bank river approach; provisional Vales association'
    return None,'Ambiguous sector boundary, mountain jurisdiction, or transition; no allocation'

def main(out):
    out.mkdir(parents=True,exist_ok=True)
    prior(out/'prior_resources')
    c0=json.loads((out/'prior_resources/resource_crosswalk_GAMEPLAY.json').read_text())
    m0=json.loads((out/'prior_resources/map/lower_anduin_map_GAMEPLAY.json').read_text())
    _,_,rows0,tiles0,_=build(c0,m0)
    build_map(out/'map')
    full=json.loads((out/'map/caradhras_map_GAMEPLAY.json').read_text())
    assert len(full['tiles'])==621 and len(full['routes'])==1391
    assert full['tiles'][:301]==m0['tiles'] and full['routes'][:674]==m0['routes']
    c=copy.deepcopy(c0)
    c['map_source']='allocated_map_subset_GAMEPLAY.json'
    c['allocation_rule']+=' Northern candidate mask; uncertain cells withheld, area split uniform and conditional only.'
    reviews=[]
    for i,t in enumerate(full['tiles'][301:],301):
        stage='east' if i<499 else 'high' if i<533 else 'south'
        s,basis=candidate(t,stage)
        reviews.append({'hex_id':t['id'],'stage':stage,'exercise_owner':t['owner'],'sector_id':s or '', 'classification':'GAMEPLAY_ASSUMPTION' if s else 'UNKNOWN','basis':basis})
        if s:c['cells'].append({'hex_id':t['id'],'sector_id':s,'classification':'GAMEPLAY_ASSUMPTION','basis':basis})
    assert len(reviews)==320
    assigned={x['hex_id'] for x in c['cells']}
    withheld={x['hex_id'] for x in reviews if not x['sector_id']}
    assert len(assigned)+len(withheld)==621 and not assigned&withheld
    assert len(assigned)>301 and withheld
    subset=copy.deepcopy(full)
    subset['tiles']=[t for t in full['tiles'] if t['id'] in assigned]
    subset['routes']=[e for e in full['routes'] if {e['a'],e['b']}<=assigned]
    subset['scope']='Economic calculation subset ONLY; not a playable movement map'
    c,_,rows,tiles,f=build(c,subset)
    assert len(rows)==178 and len(tiles)==len(assigned)*3 and len(f)==81
    assert c['cells'][:301]==c0['cells']
    prev={(x['preset'],x['sector_id']):x for x in rows0}
    fields=[k[:-6] for k in rows[0] if k.endswith('_total')]
    changed={x['sector_id'] for x in reviews if x['sector_id']}
    for x in rows:
        old=prev[x['preset'],x['sector_id']]
        for k in fields:
            assert x[k+'_total']==old[k+'_total']
            assert x[k+'_on_map']+x[k+'_off_map']==x[k+'_total']
            delta=x[k+'_on_map']-old[k+'_on_map']
            assert delta==old[k+'_off_map']-x[k+'_off_map']>=0
            if x['sector_id'] not in changed:assert delta==0
    # Prior tile allocations remain exactly unchanged (no added cells in previously mapped sectors).
    assert not changed&{x['sector_id'] for x in c0['cells']}
    oldtile={(x['preset'],x['hex_id']):x for x in tiles0}
    for x in tiles:
        key=(x['preset'],x['hex_id'])
        if key in oldtile:assert x==oldtile[key]
    # Independent resources are not added to any allied treasury or store.
    # No physical supply setup is generated: access and transfer rights remain unknown.
    summary={'board_cells':621,'board_links':1391,'allocated':len(assigned),'withheld':len(withheld),
             'new_allocations':dict(Counter(x['sector_id'] for x in reviews if x['sector_id'])),
             'withheld_by_stage':dict(Counter(x['stage'] for x in reviews if not x['sector_id'])),
             'source_rows':len(rows),'tile_rows':len(tiles),'legacy_faction_cases':len(f),
             'central_new_sector_rows':[x for x in rows if x['preset']=='Central' and x['sector_id'] in changed],
             'physical_supply_authorized':False,'historic_model_changed':False}
    for name,rr in [('sector_resource_ledger.csv',rows),('hex_resource_ledger.csv',tiles),('northern_candidate_review.csv',reviews),('legacy_opening_faction_sensitivity.csv',f)]:
        write(out,name,rr)
    for name,obj in [('resource_crosswalk_GAMEPLAY.json',c),('allocated_map_subset_GAMEPLAY.json',subset),('summary.json',summary)]:
        (out/name).write_text(json.dumps(obj,indent=2)+'\n')
    print('NORTHERN_RESOURCE_RESULT',json.dumps(summary))

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--out',type=Path,default=ROOT/'generated/northern-resources')
    main(p.parse_args().out)
