#!/usr/bin/env python3
"""Check source-graded candidate route ledger against actual province seed.

This tests data integrity, NOT geographical truth. No historical adjacency is inferred.
"""
import csv
import sys
from collections import Counter, defaultdict, deque
from pathlib import Path

FIELDS = {'from_id','to_id','mode','source_reference','evidence_grade','status','notes'}
GRADES = {'A_TOPOGRAPHIC_RELATION','B_CORRIDOR_ONLY','C_PARTICIPATION_ONLY'}

def validate(routes_path, seed_path):
    with Path(seed_path).open(encoding='utf-8', newline='') as f:
        provinces = {r['sector_id'] for r in csv.DictReader(f)}
    with Path(routes_path).open(encoding='utf-8', newline='') as f:
        reader = csv.DictReader(f)
        if not FIELDS <= set(reader.fieldnames or []):
            raise ValueError('Missing route ledger columns')
        rows = list(reader)
    if not rows:
        raise ValueError('Empty candidate ledger')
    seen, graph, grades = set(), defaultdict(set), Counter()
    for i, r in enumerate(rows, 2):
        a, b = r['from_id'], r['to_id']
        edge = frozenset((a,b))
        if a == b or len(edge) != 2 or edge in seen:
            raise ValueError(f'Line {i}: self-loop or duplicate undirected edge')
        if a not in provinces or b not in provinces:
            raise ValueError(f'Line {i}: endpoint missing from province seed')
        if r['evidence_grade'] not in GRADES:
            raise ValueError(f'Line {i}: unknown evidence grade')
        if r['status'] != 'PROVISIONAL_GAMEPLAY':
            raise ValueError(f'Line {i}: candidate incorrectly promoted to verified adjacency')
        if not all(r[k].strip() for k in ('mode','source_reference','notes')):
            raise ValueError(f'Line {i}: missing route provenance')
        seen.add(edge)
        graph[a].add(b)
        graph[b].add(a)
        grades[r['evidence_grade']] += 1
    start = next(iter(graph))
    visited, queue = {start}, deque([start])
    while queue:
        for other in graph[queue.popleft()]:
            if other not in visited:
                visited.add(other)
                queue.append(other)
    return {'candidate_edges':len(seen),'covered_provinces':len(graph),
            'uncovered_seed_provinces':len(provinces-set(graph)),
            'connected':len(visited)==len(graph),'grades':dict(sorted(grades.items()))}

if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit('Usage: python3 scripts/validate_candidate_routes.py candidate_routes.csv province_seed.csv')
    print(validate(*sys.argv[1:]))
