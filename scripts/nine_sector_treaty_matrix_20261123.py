"""Exhaustive treaty and optional-route sensitivity: 2^2 x 2^3 = 32 cases.
Run: python scripts/nine_sector_treaty_matrix_20261123.py
GAMEPLAY_ASSUMPTION. Writes no files; prints verified results.
"""
from itertools import combinations, product
from nine_sector_replay_20261123 import State, NEUTRALS, OPTIONAL, supplied

def subsets(items):
    seq = sorted(items)
    return [frozenset(c) for k in range(len(seq)+1) for c in combinations(seq,k)]

def matrix():
    for rights, enabled in product(subsets(NEUTRALS), subsets(OPTIONAL)):
        s = State()
        s.supply_rights.update(rights)
        yield rights, enabled, supplied(s,'NE13',enabled)

if __name__ == '__main__':
    rows = list(matrix())
    assert len(rows) == 32
    for rights, enabled, reached in rows:
        assert reached == (rights == NEUTRALS), (rights,enabled,reached)
    assert sum(bool(reached) for _,_,reached in rows) == 8
    print('PASS: 32/32 cases; 8 supplied, 24 unsupplied')
    print('Both NE05 and NE13 neutral supply treaties required; optional routes do not bypass either.')
