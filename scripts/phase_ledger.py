#!/usr/bin/env python3
"""Build the M2 campaign phase ledger (S.A. 3429 / 3434 / 3441) from the frozen Step4D archive.

Inputs (read-only, SHA-256 checked against archive/stages/step_00/SHA256_MANIFEST.txt):
  archive/stages/step_00/outputs/39_Faction_D_Operational_Evidence_and_Comparators.csv
  archive/stages/step_00/outputs/21_Phase_D_Cases_Three_Presets_NOT_DEPLOYMENTS.csv

Outputs:
  deliverables/02_phase_ledger_CONDITIONAL.csv          117 rows = 3 presets x 13 factions x 3 phases
  deliverables/02_phase_case_reconciliation_CONDITIONAL.csv  21 Step4D cases recomputed from the ledger

Rules (AGENTS.md, docs/RESEARCH_PROTOCOL.md):
  * No battle attendance is filled: deployed_troops is always UNKNOWN.
  * Comparator columns are copied verbatim from the archive; they are institutional
    comparators, never deployments, and field-muster and Roman values are never added together.
  * participation_class only classifies the archived qualitative status text; it adds no fact.
"""
import csv, hashlib, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARCH = os.path.join(ROOT, 'archive', 'stages', 'step_00')
FACTIONS_CSV = 'outputs/39_Faction_D_Operational_Evidence_and_Comparators.csv'
CASES_CSV = 'outputs/21_Phase_D_Cases_Three_Presets_NOT_DEPLOYMENTS.csv'
LEDGER_OUT = os.path.join(ROOT, 'deliverables', '02_phase_ledger_CONDITIONAL.csv')
RECON_OUT = os.path.join(ROOT, 'deliverables', '02_phase_case_reconciliation_CONDITIONAL.csv')

PRESETS = ['Minimal', 'Central', 'Maximal']
# Coalition membership exactly as archive/stages/step_00/scripts/build_round_d.py lines 48-49.
GOOD = ['Gondor', 'Arnor', 'Lindon', 'Imladris', 'Greenwood', 'Lórinand', 'Khazad-dûm']
EVIL = ['Mordor', 'Umbar', 'Harad', 'Khand', 'Rhûn']
INDEPENDENT = ['Independent']

PHASES = [  # (phase_year, archived status column, label)
    ('3429', 'status3429', 'S.A. 3429 Sauron attacks Gondor'),
    ('3434', 'status3434', 'S.A. 3434 Alliance host at Dagorlad'),
    ('3441', 'status3441', 'S.A. 3434-3441 siege of Barad-dur to its end'),
]

COMPARATORS = ['field_muster_A2_reference', 'roman90_A2_not_deployment',
               'roman365_A2_population_scaled_derived']

# Classification of the archived status text only. Categories:
#   ATTESTED_ACTIVE      text names the polity/leader acting in the phase; force size unknown
#   ATTESTED_LOSSES      text records leader death or qualitative host losses; numbers unknown
#   NOT_ESTABLISHED      text says participation is not attested, established or quantified
#   NOT_ASSIGNED         independent territories; no automatic alignment or force
CLASS = {
    ('Gondor', '3429'): 'ATTESTED_ACTIVE', ('Gondor', '3434'): 'ATTESTED_ACTIVE', ('Gondor', '3441'): 'ATTESTED_LOSSES',
    ('Arnor', '3429'): 'NOT_ESTABLISHED', ('Arnor', '3434'): 'ATTESTED_ACTIVE', ('Arnor', '3441'): 'ATTESTED_LOSSES',
    ('Lindon', '3429'): 'NOT_ESTABLISHED', ('Lindon', '3434'): 'ATTESTED_ACTIVE', ('Lindon', '3441'): 'ATTESTED_LOSSES',
    ('Imladris', '3429'): 'NOT_ESTABLISHED', ('Imladris', '3434'): 'ATTESTED_ACTIVE', ('Imladris', '3441'): 'ATTESTED_ACTIVE',
    ('Greenwood', '3429'): 'NOT_ESTABLISHED', ('Greenwood', '3434'): 'ATTESTED_ACTIVE', ('Greenwood', '3441'): 'ATTESTED_LOSSES',
    ('Lórinand', '3429'): 'NOT_ESTABLISHED', ('Lórinand', '3434'): 'ATTESTED_ACTIVE', ('Lórinand', '3441'): 'ATTESTED_LOSSES',
    ('Khazad-dûm', '3429'): 'NOT_ESTABLISHED', ('Khazad-dûm', '3434'): 'ATTESTED_ACTIVE', ('Khazad-dûm', '3441'): 'NOT_ESTABLISHED',
    ('Mordor', '3429'): 'ATTESTED_ACTIVE', ('Mordor', '3434'): 'ATTESTED_ACTIVE', ('Mordor', '3441'): 'ATTESTED_ACTIVE',
    ('Independent', '3429'): 'NOT_ASSIGNED', ('Independent', '3434'): 'NOT_ASSIGNED', ('Independent', '3441'): 'NOT_ASSIGNED',
}
for f in ('Umbar', 'Harad', 'Khand', 'Rhûn'):
    for y in ('3429', '3434', '3441'):
        CLASS[(f, y)] = 'NOT_ESTABLISHED'

# Archived status texts whose own event lies outside their column's phase. Recorded, not corrected.
PERIOD_FLAGS = {
    ('Lórinand', '3441'): 'ARCHIVE_TEXT_DESCRIBES_3434_DAGORLAD_EVENT_IN_3441_COLUMN',
    ('Greenwood', '3441'): 'ARCHIVE_TEXT_SPANS_WHOLE_WAR_NOT_SIEGE_ONLY',
}

# Step4D cases, mapping each to the ledger phase and the exact inclusion and comparator keys
# used by build_round_d.py (CASES list). Pastoral cases change only the Evil key.
CASE_RULES = {
    '3429: Gondor versus Mordor': ('3429', ['Gondor'], ['Mordor'], 'roman90_A2_not_deployment', 'roman90_A2_not_deployment'),
    '3429: Gondor versus all aligned': ('3429', ['Gondor'], EVIL, 'roman90_A2_not_deployment', 'roman90_A2_not_deployment'),
    '3434: Dagorlad, Roman comparator': ('3434', GOOD, EVIL, 'roman90_A2_not_deployment', 'roman90_A2_not_deployment'),
    '3434: pastoral 6-tent comparator': ('3434', GOOD, EVIL, 'roman90_A2_not_deployment', 'KH_RH_6tent_institutional_test'),
    '3434: pastoral 3-tent comparator': ('3434', GOOD, EVIL, 'roman90_A2_not_deployment', 'KH_RH_3tent_institutional_test'),
    '3434: pastoral 2-tent comparator': ('3434', GOOD, EVIL, 'roman90_A2_not_deployment', 'KH_RH_2tent_institutional_test'),
    '3434-3441: year-round establishment': ('3441', GOOD, EVIL, 'roman365_A2_population_scaled_derived', 'roman365_A2_population_scaled_derived'),
}


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 16), b''):
            h.update(chunk)
    return h.hexdigest()


def manifest():
    out = {}
    with open(os.path.join(ARCH, 'SHA256_MANIFEST.txt'), encoding='utf-8') as fh:
        for line in fh:
            parts = line.split()
            if len(parts) == 2:
                out[parts[1]] = parts[0]
    return out


def load(rel):
    with open(os.path.join(ARCH, rel), newline='', encoding='utf-8') as fh:
        return list(csv.DictReader(fh))


def check_inputs():
    m = manifest()
    for rel in (FACTIONS_CSV, CASES_CSV):
        got = sha256(os.path.join(ARCH, rel))
        if m.get(rel) != got:
            raise SystemExit(f'SHA-256 mismatch for {rel}: manifest {m.get(rel)} vs file {got}')
    return {rel: m[rel] for rel in (FACTIONS_CSV, CASES_CSV)}


def build():
    hashes = check_inputs()
    factions = load(FACTIONS_CSV)
    by = {(r['preset'], r['faction']): r for r in factions}
    if len(factions) != 39 or len(by) != 39:
        raise SystemExit('expected 39 unique preset/faction rows')
    order = GOOD + EVIL + INDEPENDENT
    ledger = []
    for p in PRESETS:
        for year, col, label in PHASES:
            for f in order:
                r = by[(p, f)]
                row = {
                    'preset': p, 'phase_year': year, 'phase_label': label, 'faction': f,
                    'alignment': r['alignment'],
                    'archived_status_column': col, 'archived_status_text': r[col],
                    'participation_class': CLASS[(f, year)],
                    'archive_period_flag': PERIOD_FLAGS.get((f, year), ''),
                }
                for k in COMPARATORS:
                    row[k] = r[k]
                row.update({
                    'comparator_kind': 'INSTITUTIONAL_COMPARATOR_NOT_DEPLOYMENT',
                    'deployed_troops': 'UNKNOWN',
                    'evidence_label': 'CONDITIONAL_CASE' if f not in INDEPENDENT else 'UNKNOWN',
                    'source_file': 'archive/stages/step_00/' + FACTIONS_CSV,
                    'source_sha256': hashes[FACTIONS_CSV],
                    'source_lore': r['source_lore'],
                })
                ledger.append(row)

    lk = {(r['preset'], r['phase_year'], r['faction']): r for r in ledger}
    recon = []
    for c in load(CASES_CSV):
        phase, g, e, gk, ek = CASE_RULES[c['case']]
        p = c['preset']
        # Pastoral keys are not ledger columns; read them from the same archived faction row.
        # math.fsum is correctly rounded on every Python version (builtin sum changed in 3.12).
        gsum = math.fsum(float(lk[(p, phase, f)].get(gk) or by[(p, f)][gk]) for f in g)
        esum = math.fsum(float(lk[(p, phase, f)].get(ek) or by[(p, f)][ek]) for f in e)
        ga, ea = float(c['good_force_INSTITUTIONAL_COMPARATOR']), float(c['evil_force_INSTITUTIONAL_COMPARATOR'])
        recon.append({
            'preset': p, 'step4d_case': c['case'], 'step4d_year_or_period': c['year_or_period'],
            'ledger_phase_year': phase, 'good_members': '+'.join(g), 'evil_members': '+'.join(e),
            'good_key': gk, 'evil_key': ek,
            'good_recomputed': repr(gsum), 'good_archived': c['good_force_INSTITUTIONAL_COMPARATOR'],
            'evil_recomputed': repr(esum), 'evil_archived': c['evil_force_INSTITUTIONAL_COMPARATOR'],
            'max_abs_diff': repr(max(abs(gsum - ga), abs(esum - ea))),
            'exact_deployed_good': c['exact_deployed_good'], 'exact_deployed_evil': c['exact_deployed_evil'],
            'source_file': 'archive/stages/step_00/' + CASES_CSV, 'source_sha256': hashes[CASES_CSV],
        })
    return ledger, recon


def write(path, rows):
    with open(path, 'w', newline='', encoding='utf-8') as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]), lineterminator='\n')
        w.writeheader()
        w.writerows(rows)


def main(argv):
    ledger, recon = build()
    worst = max(float(r['max_abs_diff']) for r in recon)
    if '--check' in argv:
        for path, rows in ((LEDGER_OUT, ledger), (RECON_OUT, recon)):
            with open(path, newline='', encoding='utf-8') as fh:
                if list(csv.DictReader(fh)) != rows:
                    raise SystemExit(f'{os.path.relpath(path, ROOT)} is stale; run scripts/phase_ledger.py')
    else:
        write(LEDGER_OUT, ledger)
        write(RECON_OUT, recon)
    print(f'ledger rows {len(ledger)}; Step4D cases reconciled {len(recon)}; max abs diff {worst:.3g}; deployed troops: UNKNOWN')
    if worst > 1e-6:
        raise SystemExit('Step4D phase cases NOT reproduced from ledger')


if __name__ == '__main__':
    main(sys.argv[1:])
