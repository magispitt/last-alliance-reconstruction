#!/usr/bin/env python3
"""Audit a provisional scenario and route ledger; optionally check archived owners."""
import csv
import json
import sys
from pathlib import Path

def audit(scenario_path, routes_path, seed_path=None):
    scenario = json.loads(Path(scenario_path).read_text(encoding='utf-8'))
    with Path(routes_path).open(newline='', encoding='utf-8') as handle:
        rows = list(csv.DictReader(handle))
    graph = scenario['graph']
    assert set(graph) == set(scenario['initial']['control']), 'Province coverage mismatch'
    edges = set()
    for node, neighbours in graph.items():
        assert len(neighbours) == len(set(neighbours)) and node not in neighbours
        for other in neighbours:
            assert other in graph and node in graph[other], 'Nonreciprocal route'
            edges.add(frozenset((node, other)))
    ledger_edges = [frozenset((r['from_id'], r['to_id'])) for r in rows]
    assert len(ledger_edges) == len(set(ledger_edges)), 'Duplicate ledger edge'
    assert set(ledger_edges) == edges, 'CSV and scenario route mismatch'
    assert all(r['classification'] == 'GAMEPLAY_ASSUMPTION' and r['status'] == 'PROVISIONAL'
               and r['evidence_grade'] == 'UNVERIFIED' for r in rows), 'Unjustified source grade'
    provenance = scenario['route_provenance']
    assert {frozenset((r['from'], r['to'])) for r in provenance} == edges
    assert len(provenance) == len(edges)
    assert all(r['classification'] == 'GAMEPLAY_ASSUMPTION' for r in provenance)
    assert scenario['classification'] == 'GAMEPLAY_ASSUMPTION'
    if seed_path is not None:
        with Path(seed_path).open(newline='', encoding='utf-8') as handle:
            seed = {r['sector_id']: r for r in csv.DictReader(handle)}
        assert set(graph) <= set(seed), 'Unknown archive sector'
        assert all(r['source_reference'] == 'deliverables/03_provinces_SOURCE_SEED.csv' for r in rows)
        assert seed['NE13']['alignment_first_order'] == 'Independent', 'Archived control assumption changed'
        assert scenario['initial']['control']['NE13'] == 'Evil', 'Expected tutorial override missing'
        for node in graph:
            if node != 'NE13':
                expected = 'Good' if seed[node]['alignment_first_order'].startswith('Good') else 'Evil'
                assert scenario['initial']['control'][node] == expected, 'Unexpected owner override'
    return {'nodes': len(graph), 'edges': len(edges), 'archive_seed_checked': seed_path is not None}

if __name__ == '__main__':
    if len(sys.argv) not in (3, 4):
        raise SystemExit('Usage: python3 scripts/validate_provisional_route_scenario.py scenario.json routes.csv [seed.csv]')
    print('PASS', audit(*sys.argv[1:]))
