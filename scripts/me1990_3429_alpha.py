"""Run both existing 3429 invasion branches on the conserved 301-cell board.

No new historical quantities, routes, combat rolls or resource access.
The scripted outcomes remain referee examples, not an automatic battle model.
"""
import argparse
import json
from pathlib import Path
from me1990_lower_anduin_resources import main as build_board
from me1990_branching_resources import build, ROOT
from me1990_manoeuvre_resources import state
from me1990_invasion_replay import replay
from me1990_banners import integer
from me1990_physical_supply import audit

def opening(board):
    m = json.loads((board / 'map/lower_anduin_map_GAMEPLAY.json').read_text())
    c = json.loads((board / 'resource_crosswalk_GAMEPLAY.json').read_text())
    assert len(m['tiles']) == 301 and len(m['routes']) == 674
    _, _, rows, tiles, _ = build(c, m)
    s = state(m, rows, tiles)
    assert sum(b.strength for b in s.banners.values() if b.faction == 'Gondor') == 22
    assert sum(b.strength for b in s.banners.values() if b.faction == 'Mordor') == 6
    assert audit(s)['initial_kg'] == 11448668
    assert s.treasury == {'Gondor': 1247, 'Mordor': 417}
    return s

def objective(snapshot):
    """Draft 3429-only territorial objective, not a historical victory judgement."""
    if snapshot['period'] != '3430 opening':
        raise ValueError('Score only after 3429 winter administration')
    ithil, osg = snapshot['control_Ithil'], snapshot['control_Osgiliath']
    if ithil not in ('Gondor', 'Mordor') or osg not in ('Gondor', 'Mordor'):
        raise ValueError('Unsupported objective control')
    if osg == 'Mordor':
        return 'Mordor breakthrough'
    if ithil == 'Mordor':
        return 'Mordor limited victory'
    if snapshot['siege']:
        return 'Contested: siege unresolved'
    return 'Gondor defensive victory'

def main(out):
    out.mkdir(parents=True, exist_ok=True)
    board = out / 'board'
    build_board(board)
    s = opening(board)
    results = {}
    for branch, expected in [('capture', 'Mordor limited victory'),
                             ('hold', 'Gondor defensive victory')]:
        result = replay(branch, initial=s)
        final = result['snapshots'][-1]
        assert objective(final) == expected
        assert final['manpower']['initial'] == 28
        assert final['grain']['initial_kg'] == 11448668
        assert final['grain']['reserve_kg'] + final['grain']['store_kg'] + final['grain']['consumed_kg'] + final['grain']['lost_kg'] == 11448668
        assert final['control_Osgiliath'] == 'Gondor'
        assert final['ownership_Ithil'] == 'Gondor'
        assert len(result['battle_results']) == 2
        result['objective_GAMEPLAY'] = expected
        result['board_cells'] = 301
        result['board_links'] = 674
        (out / (branch + '.json')).write_text(json.dumps(result, indent=2) + '\n')
        results[branch] = {'objective': expected, 'final': final}
        assert not s.history and not s.service and not s.battle_results
        assert sum(b.strength for b in s.banners.values()) == 28
    (out / 'summary.json').write_text(json.dumps(results, indent=2) + '\n')
    print('OPENING_ALPHA_RESULT', json.dumps(results))

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--out', type=Path, default=ROOT / 'generated/3429-alpha')
    main(p.parse_args().out)
