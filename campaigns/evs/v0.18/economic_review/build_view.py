"""Build read-only game data; source economic estimates only, not live tax."""
from pathlib import Path
import csv,json
R=Path(__file__).resolve().parent
with (R/'hex_economy.csv').open(encoding='utf-8-sig') as f:
 cells={r['hex']:[round(float(r[k]),2) for k in ('quantified_tax','quantified_pop','quantified_grain')] for r in csv.DictReader(f) if r['mode']=='weighted' and any(float(r[k])>0 for k in ('quantified_tax','quantified_pop','quantified_grain'))}
with (R/'faction_economy.csv').open(encoding='utf-8-sig') as f:
 fields=('original_tax','weighted_same_claim_tax','weighted_claimed_tax','weighted_same_claim_pop','weighted_same_claim_grain','annual_full_upkeep','weighted_same_claim_grain_balance_55','weighted_same_claim_grain_balance_80')
 factions={r['faction']:{k:round(float(r[k]),2) for k in fields if r[k]!=''}|{'quantified':r['source_population_status'].startswith('quantified')} for r in csv.DictReader(f)}
with (R/'terrain_review.csv').open(encoding='utf-8-sig') as f:review={r['hex']:r['candidate'] for r in csv.DictReader(f)}
(R.parent/'economic_view.json').write_text(json.dumps({'cells':cells,'factions':factions,'terrain_review':review},separators=(',',':'))+'\n')
print(len(cells),len(factions),len(review))
