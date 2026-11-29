"""Regression for scripts/phase_ledger.py (M2 phase ledger). CONDITIONAL_CASE only; asserts no deployment.
Run: python3 scripts/test_phase_ledger.py
"""
import csv, os, shutil, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import phase_ledger as pl

ledger, recon = pl.build()
arch = {(r['preset'], r['faction']): r for r in pl.load(pl.FACTIONS_CSV)}

# 1. Shape: 3 presets x 3 phases x 13 factions, unique keys; all 39 archived faction rows preserved.
assert len(ledger) == 117, len(ledger)
keys = {(r['preset'], r['phase_year'], r['faction']) for r in ledger}
assert len(keys) == 117
assert {(r['preset'], r['faction']) for r in ledger} == set(arch) and len(arch) == 39

# 2. No battle attendance filled; comparator values verbatim from the archive; status text verbatim.
for r in ledger:
    src = arch[(r['preset'], r['faction'])]
    assert r['deployed_troops'] == 'UNKNOWN'
    assert r['comparator_kind'] == 'INSTITUTIONAL_COMPARATOR_NOT_DEPLOYMENT'
    for k in pl.COMPARATORS:
        assert r[k] == src[k], (r['preset'], r['faction'], k)
    assert r['archived_status_text'] == src[r['archived_status_column']]
    assert r['participation_class'] in {'ATTESTED_ACTIVE', 'ATTESTED_LOSSES', 'NOT_ESTABLISHED', 'NOT_ASSIGNED'}
    if r['faction'] == 'Independent':
        assert r['participation_class'] == 'NOT_ASSIGNED' and r['evidence_label'] == 'UNKNOWN'

# 3. Classification never claims more than its archived text: "not attested/established/quantified"
#    and "no complete expedition / not yet combined / no distinct field force" must be NOT_ESTABLISHED.
NEG = ('not attested', 'not established', 'not quantified', 'no complete expedition',
       'not yet combined', 'no distinct field force', 'participation unknown', 'continuing contingent unknown')
for r in ledger:
    if any(n in r['archived_status_text'] for n in NEG):
        assert r['participation_class'] == 'NOT_ESTABLISHED', (r['faction'], r['phase_year'])

# 4. Known archive period inconsistency is flagged, not silently fixed.
lor = [r for r in ledger if r['faction'] == 'Lórinand' and r['phase_year'] == '3441']
assert all(r['archived_status_text'].startswith('Dagorlad:') and r['archive_period_flag'] for r in lor)

# 5. All 21 Step4D cases reproduced exactly from ledger members; Independent never in a coalition sum;
#    field-muster values never combined with Roman values.
assert len(recon) == 21 and {c['step4d_case'] for c in recon} == set(pl.CASE_RULES)
for c in recon:
    assert float(c['max_abs_diff']) <= 1e-9, c
    assert 'Independent' not in c['good_members'] + c['evil_members']
    assert 'field_muster' not in c['good_key'] + c['evil_key']
    assert c['exact_deployed_good'] == c['exact_deployed_evil'] == 'UNKNOWN'

# 6. Committed deliverables are up to date with the builder.
pl.main(['--check'])

# 7. Tampered archive input is rejected (SHA-256 manifest gate), and a wrong case total is caught.
tmp = tempfile.mkdtemp()
try:
    shutil.copytree(pl.ARCH, os.path.join(tmp, 'step_00'))
    bad = os.path.join(tmp, 'step_00', pl.CASES_CSV)
    with open(bad, encoding='utf-8') as fh:
        rows = list(csv.DictReader(fh))
    rows[0]['good_force_INSTITUTIONAL_COMPARATOR'] = '99999'
    with open(bad, 'w', newline='', encoding='utf-8') as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]), lineterminator='\n'); w.writeheader(); w.writerows(rows)
    saved = pl.ARCH
    pl.ARCH = os.path.join(tmp, 'step_00')
    try:
        pl.build()
        raise AssertionError('tampered archive was accepted')
    except SystemExit as e:
        assert 'SHA-256 mismatch' in str(e)
    pl.check_inputs = lambda: {pl.FACTIONS_CSV: 'x', pl.CASES_CSV: 'x'}  # bypass hash to test reconciliation
    _, r2 = pl.build()
    assert float(r2[0]['max_abs_diff']) > 1, 'wrong archived total not detected'
    pl.ARCH = saved
finally:
    shutil.rmtree(tmp)

print('phase ledger: 117 rows, 21/21 Step4D cases exact, deployments UNKNOWN, tamper checks OK')
