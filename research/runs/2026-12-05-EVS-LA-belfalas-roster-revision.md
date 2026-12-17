# Owner-approved Belfalas infantry revision

2026-12-05. Conditional gameplay roster, not a historical population or budget change. Ledger: `research/proposals/EVS_LA_belfalas_rosters_20261205.json` at `89228c35a7d446147439681a0afc316b8748f13e`. Prior roster revision 821bca528cfffeafd679515a4797d97cbda3543f.

Printed WotR p97 visually verified. Men-at-arms of Dol Amroth and Foot Knights of Dol Amroth adopted in Gondor LA only, display names Men-at-arms of Belfalas and Foot Knights of Belfalas. Both Common, one to six companies, 8 models/company, Knight Champion +50, Banner +35, Horn +15. Men-at-arms 35/company, hand weapons/heavy armour/pikes, full 310; Foot Knights 45/company, hand weapons/heavy armour/shields, full 370; retain For Dol Amroth! mechanic (display For Belfalas!, unstoppable charge on 4+ with adequate movement). No mounted knights or Imrahil. Second Age use conditional, not literal attestation.

Reoptimized ordinary counts exhaustively over balanced remainder masks: maximize Rare formation count then spend; both formation and company rarity caps; unchanged Fortune/Fate purchases and points, same fixed faction budget. Deterministic first tie. Other 40 armies unchanged.

| Profile | Formations | Companies | Models | Points |
|---|---:|---:|---:|---:|
| Númenórean Warriors | 97 | 582 | 4656 | 24250 |
| Númenórean Archers | 97 | 582 | 4656 | 27160 |
| Dúnedain Veteran Infantry | 96 | 576 | 4608 | 29760 |
| Dúnedain Veteran Archers | 96 | 576 | 4608 | 32640 |
| Men-at-arms of Belfalas | 96 | 576 | 4608 | 29760 |
| Foot Knights of Belfalas | 96 | 576 | 4608 | 35520 |
| Dúnedain Elite Infantry | 115 | 690 | 5520 | 35650 |
| Avenger Bolt Thrower | 116 | 696 | artillery | 34800 |
| Battlecry Trebuchet | 116 | 348 | artillery | 34800 |
| Axemen of Lossarnach | 116 | 696 | 5568 | 23200 |
| Clansmen of Lamedon | 115 | 690 | 5520 | 26450 |

Gondor models 45505 → 44353 (includes Isildur), engines 1071 → 1044, spend 361125, reserve 8, cap 361133; 361 Fortunes at 27,050 points unchanged. LA Good 179,749 models, 2,181 engines, 1,688,315 spent, 955 integer-budget reserve. Other coalition totals unchanged.

Generation checks: maximum-size/full-command cost, both rarity caps, within-rarity balance <=1, budget, Fortune counts/points, regenerated affected target capacities and examples, unchanged remaining 40 faction records, coalition spend/reserve/budgets/models/choice counts. Revised JSON reopened from GitHub. No standalone optimizer persisted, no CI run, no full tactical Fortune adjudication or demographic double-counting audit. No merge to main.

M0 100% · M1 85% · M2 85% · M3 72% · M4 78% · M5 52% · M6 0%. Current focus M2 historical eligibility; maturity unchanged.
