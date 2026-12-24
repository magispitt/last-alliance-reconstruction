# The Last Alliance start (March S.A. 3429): brief for the data work

Written 24 December 2026 for ChatGPT's steps LA1 to LA4. It holds what is settled, which files to use and the rules every step follows. The step itself is in the prompt.

The 1693 game stays as it is. This work produces data and evidence for a second starting point, not a playable one.

## 1. Settled by Angus: do not reopen

- The war opens in March 3429, before Sauron's attack on Minas Ithil. Minas Ithil is Gondor's.
- The Men of the Mountains are a people of their own, not part of Gondor.
- Harondor is its own neutral people ("Harondor Men").
- Southern Greenwood is Lórinand's.
- Arnor is allied to Gondor but not at war at the start.
- Rhûn, Khand and Harad are on Sauron's side.
- No land is unclaimed. Thinly settled land may belong to a neutral people.
- Erebor belongs to the Iron Hills Dwarves. It has no city yet. The Dwarves are already recalculated and are not part of this work.
- Each people starts with as few supply depots as its armies need to cross its own land.
- Every troop type has one grade: guards, household troops and knights veteran, militia and Wild Men levy, everyone else ordinary (`evs/lb/troop_grades.cjs`).
- Numbers rest on historical evidence or Tolkien's text. Never use game boxes, sample armies or points totals as evidence of how many there were.
- Results are not tuned towards canon or towards equal sides.
- What is added for one people is added for all four, unless the evidence differs.

## 2. Working army sizes

| People | Soldiers | Share of the population |
|---|---:|---:|
| Gondor | 94,262 | 0.81% |
| Arnor | 68,924 | 0.81% |
| Umbar | 14,125 | 0.81% |
| Imladris | 7,239 | 5.80% |
| Harondor Men | 3,861 | 0.81% |

These stand until Angus changes them. A step may recommend another figure, but never put it into use. "Thinly settled" on the map is a reading of the texts, not a measured population; where the evidence contradicts it, say so.

## 3. A mismatch that step LA1 has to explain

The sizes above come from older population totals. Summing the project's people-by-hex register over the new map gives different people for the same names. This is a quick sum by Claude; reproduce it first.

| People | Residents on their land | Yearly output (tGVE) | Soldiers at the same share |
|---|---:|---:|---:|
| Gondor (without Harondor) | 9,673,166 | 15,922,553 | about 78,000 |
| Arnor | 9,230,063 | 10,368,801 | about 74,500 |
| Umbar | 1,924,771 | 4,487,214 | about 15,500 |
| Imladris | 237,055 | 316,428 | see below |
| Harondor Men | 728,182 | 1,141,355 | about 5,900 |
| Men of the Mountains | 3,073,507 | 3,267,986 | about 24,800 (the setup note has 14,980) |

- The register places people where they lived in 1693. The map calls some land thinly settled where the register has many people: Enedwaith 783,152, Drúwaith Iaur 672,642, Calenardhon 828,638, Harondor 728,182, southern Greenwood 662,026.
- The people on Imladris's land in the register are mostly Men and Elves of Eregion, so the Elves' share of 5.80% can't simply be applied to all of them.
- Nothing yet accounts for the years between: the felling of the forests of Minhiriath and Enedwaith, the war of 1693 to 1701, the ruin of Eregion, the founding of Imladris, or the Exiles from Númenor.

## 4. Files

| What | Where |
|---|---|
| Land in 3429, a region and a holder for every hex | `evs/reference/la3429_political_map.json`; read it with `hexes(data,{harondor:"Harondor Men"})` in `evs/scripts/la3429_map.cjs`. If they are not on `research/evs-v43-composition` yet, take them from branch `claude/project-thread-tfucfs` (PR 188) |
| The hex map itself | `evs/reference/v63a_recovered_map.json`, `v63a_recovered_hydrography.json` |
| People and output by hex and source people | `evs/runs/p01r/reconciled/cohort-hex-register.csv.gz`, columns `population` and `value_tgve` |
| The original 3429 sectors, with their historical comparisons | `evs/runs/p01r/original-faction-sector-crosswalk.csv`, `original-sector-analogues.csv` |
| Method for output and food | `evs/runs/p01r/demographic-authority-and-unified-economy.md`, `evs/runs/p02a/README.md`, `evs/lb/economic_allocation_p02a.cjs` |
| Method for depots | `evs/runs/p01r/reconciled/opening-network-decision.md`, `evs/runs/p02c/README.md`, `evs/runs/p02d/owner-decisions-p02d-review-2026-12-19.md`, `evs/reference/p02f_depots_v4.json` |
| Named places with hexes | `evs/reference/p02c_dated_site_register.csv` |
| The 1693 depots in the form the game reads | `evs/reference/p02e_genesis_input.json`, `depots` |
| Troop types, quantities and grades in the form the game reads | `evs/reference/v47a_lb_reconstruction.json`, `factions` |
| Settled army make-up for the 1693 peoples | `evs/reference/COMPOSITION_DECISIONS.md` |
| Older 3429 army lists: use the troop types and heroes, never the sizes | branch `research/lb-full-fv-conversion-20261206`, `research/proposals/EVS_LA_final_opening_army_inventory_20261205.json`, war `LA_expanded_all_east_evil` |

Read only what the step needs. `evs/ROADMAP.md` is about the 1693 game.

## 5. The method for food

- A people's yearly military allocation is 2.25% of its yearly output. One supply point is 0.00085 tGVE, so yearly supply points are output × 0.0225 / 0.00085, rounded down for each depot, then divided by 12 and rounded down.
- A person eats 1 supply point a day and an animal 2. A month has 30 days.
- A depot opens with 60 days of food for the troops it feeds. Its room holds that stock, one month's issue and its largest monthly delivery.
- Each hex's output goes to one depot and is never counted twice.

## 6. Marking evidence

Every number and every place carries one mark and its reason:

| Mark | Meaning |
|---|---|
| `source` | A named text or historical study says it. Give the work and page or a link, and say whether you read it directly or through another site |
| `derived` | Calculated from marked inputs. Give the calculation |
| `guess` | A choice with no source. Say what would change it |

A historical comparison applied to Middle-earth is `derived`, never `source`. Give a low and a high figure wherever the evidence allows more than one. If you can't open a source, say so and don't cite it as read.

## 7. Working rules

- Base branch `research/evs-v43-composition`. Work on one new branch, `research/la3429-peoples`, with one draft pull request into the base. Commit and push after each part, so that nothing is lost if usage runs out.
- Write new files only in `evs/la3429/` and `evs/runs/la3429/`. Change no existing file. Claude's threads are working in `evs/browser/` and `evs/lb/`.
- Do not merge.
- Checks are small Node scripts in `evs/la3429/` that run in under a minute without packages. Don't run the full test suite or play campaigns: nothing the game reads has changed.
- End each step with a report of one page or less in `evs/runs/la3429/`: the result, the weakest numbers, and any choice Angus has to make, with a recommendation.
